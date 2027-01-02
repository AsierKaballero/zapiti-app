import { decide, likelyWinner, NEUTRAL, PLAIN_SIGHT, possible, readSena, SKILLS, winChance, withStyle, type Knowledge, type Phrase, type SeenSena, type Sight, type Skill, type TableSkills } from '../ai'
import {
  applyAction, createGame, createRandom, honestSenas, isHonest, partnerOf, SENAS, strength, teamOf, viewFor,
  type GameState, type Random, type Round, type RuleSet, type Seat, type SeatAction, type SenaId,
} from '../engine'
import { appendEvent, isUntouched, markSeen, startHandLog, type HandLog, type LogEvent } from '../history/log'
import type { Bubble, Remark, Reply, Speech, TableClient, TableCommand, TableSnapshot, TableStyle, Treat } from './client'
import { EXPRESSIONS, expressionsOf, isTreat, type ExpressionId, type TreatId } from './expressions'
import { SenaChannel } from './senaChannel'

const HUMAN: Seat = 0
const PARTNER: Seat = 2

/** Ritmo de la mesa en ms, antes de aplicar la velocidad elegida. */
const TIMING = { deal: 800, senaWindow: 4200, roundPause: 1500, bubble: 2100, callout: 3400, senaGap: 450, partnerDelay: 1500, holdBack: [900, 1000], reply: 450, replyShown: 2400, nod: 1100, remark: 500, aloud: 900, comment: [600, 700], commentAgain: 900, turn: [120, 260] } as const
/** Cuánto se lo piensa un bot: lo evidente sale solo; lo dudoso, no. */
const THINK = { obvio: [350, 300], normal: [650, 550], dudoso: [1200, 900] } as const
/** Señas del humano. Un toque breve dura `tap`; con un compañero aprendiz, `easyTap`, para que baste con tocar. */
const HAND_SENA = { min: 300, max: 4000, press: 220, tap: 450, easyTap: 1300 } as const
/** Gesto delator: cuándo empieza tras apostar y cada cuánto se repite. */
const TELL = { from: [400, 900], every: 1500 } as const
/** Por debajo, quien apuesta va de farol; por encima, lleva buena mano. */
const BLUFFING = 0.5, STRONG = 0.68

/** Expresiones: cuánto hay que esperar entre una y otra, cuánto tardan en contestarte y cada cuánto lo hacen o convidan ellos. */
const EXPRESS = { wait: 2600, reply: [700, 700], partner: 0.85, rival: 0.6, aside: 0.25, treat: 0.07, treatAt: [1200, 2500] } as const

const NO_STYLE: TableStyle = { play: NEUTRAL, shows: 'farol' }
export type TableStyles = readonly [TableStyle, TableStyle, TableStyle]

export interface LocalTableOptions {
  /** Nivel de cada bot: asientos 1, 2 y 3. */
  skills: TableSkills
  /** Carácter de cada bot, en el mismo orden. Sin él, todos juegan igual. */
  styles?: TableStyles
  seed: number
  rules?: Partial<RuleSet>
  /** 1 = normal; menos es más rápido. */
  pace?: number
  /** Partida guardada. */
  resume?: GameState
  /** Registro de la partida guardada. */
  log?: readonly HandLog[]
  /** Lo que dice un bot al empezar la partida. */
  greeting?: { seat: Seat; id: ExpressionId }
}

interface BotMind {
  seen: SeenSena[]
  /** Señas pendientes de hacer a su compañero. */
  plan: SenaId[]
  nextGazeAt: number
  nextSenaAt: number
  /** Le queda por hacer una seña falsa en esta mano. */
  decoy: boolean
  /** Seña que está mirando: cuánto le falta por ver para captarla. `Infinity` si se le escapa. */
  watching: { id: number; left: number }
  /** Repeticiones que le quedan del gesto delator y cuándo toca la siguiente. */
  tell: { from: number; until: number; times: number } | null
  /** Hasta cuándo asiente. */
  nodUntil: number
}

/** Mesa local: un humano (asiento 0) y tres bots. El tiempo entra por `tick`. */
export class LocalTable implements TableClient {
  private readonly skills: readonly Skill[]
  private readonly styles: TableStyles
  private state: GameState
  private random: Random
  private channel: SenaChannel
  private minds: BotMind[]
  private listeners = new Set<() => void>()
  private clock = 0
  private holdUntil = 0
  private actAt: number | null = null
  private senaTimeOpen = false
  private heldRound: Round | null = null
  private bubbles: (Bubble & { until: number })[] = []
  private bubbleId = 0
  private delegated = false
  private phraseFor: (Phrase | null)[] = []
  private spokenRound = ''
  private snapshot!: TableSnapshot
  private hands: readonly HandLog[]
  /** Falso si se reanudó a mitad de una mano sin registro: no se puede reconstruir. */
  private recording = false
  /** Posición en el registro de cada seña hecha en esta mano. */
  private senaAt = new Map<number, number>()
  private readonly pace: number
  /** Cosas que pasarán dentro de un momento en esta mano: respuestas y comentarios. */
  private later: { at: number; run: () => void }[] = []
  /** Seña del humano en curso o recién hecha, a la espera de saber si su compañero la captó. */
  private signing: { id: number; from: number; seen: boolean; held: boolean } | null = null
  /** Señas de los rivales que ya has contado en esta mano. */
  private told: readonly SeenSena[] = []
  /** Lo convidado en esta mano y desde cuándo puedes volver a expresar algo. */
  private treats: readonly Treat[] = []
  private expressAt = 0
  /** Azar aparte para lo que tu compañero cree ver. */
  private glance: Random
  /** Azar aparte para las expresiones: así no cambian ni una jugada. */
  private chat: Random
  private senaReply: { state: 'vista' | 'perdida'; until: number } | null = null

  constructor(options: LocalTableOptions) {
    const styles = this.styles = options.styles ?? [NO_STYLE, NO_STYLE, NO_STYLE]
    this.skills = options.skills.map((id, i) => withStyle(SKILLS[id], styles[i].play))
    this.pace = options.pace ?? 1
    this.random = createRandom(options.seed ^ 0x5eed)
    this.glance = createRandom(options.seed ^ 0x0e0e)
    this.chat = createRandom(options.seed ^ 0xc4a7)
    this.state = options.resume ?? createGame({ seed: options.seed, rules: { ...options.rules, players: 4 } })
    this.hands = options.log ?? []
    this.channel = new SenaChannel(4)
    this.minds = []
    this.startHand()
    const { greeting } = options
    if (greeting && this.state.handNumber === 1 && !this.hands.at(-1)?.events.length) this.soon(EXPRESS.treatAt[0], () => this.botExpress(greeting.seat, greeting.id, HUMAN))
    this.publish()
  }

  getSnapshot = (): TableSnapshot => this.snapshot

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /** Estado completo para guardar y reanudar. Contiene las cartas de todos: no debe llegar a la interfaz. */
  save(): GameState {
    return this.state
  }

  /** Registro de manos para el repaso. Como `save`, contiene las cartas de todos. */
  log(): readonly HandLog[] {
    return this.hands
  }

  send = (command: TableCommand): void => {
    const { legal } = viewFor(this.state, HUMAN)
    const ready = this.clock >= this.holdUntil
    switch (command.type) {
      case 'look':
        this.channel.look(HUMAN, command.at)
        break
      case 'sena':
        if (this.handOver()) return
        this.signing = { id: this.makeSena(HUMAN, command.sena, HAND_SENA.max), from: this.clock, seen: false, held: true }
        this.senaReply = null
        break
      case 'sena-end':
        this.endSena()
        break
      case 'hurry':
        this.hurry()
        break
      case 'ask-sena':
        this.askSena()
        break
      case 'say':
        if (this.state.phase !== 'jugar') return
        this.say(HUMAN, { speech: command.phrase })
        this.record({ type: 'say', seat: HUMAN, speech: command.phrase })
        this.answerPhrase(command.phrase)
        break
      case 'aviso': {
        const about = this.tellable().find((s) => s.from === command.about.from && s.sena === command.about.sena)
        if (!about) return
        this.say(HUMAN, { about })
        this.record({ type: 'aviso', seat: HUMAN, about })
        const known = this.minds[PARTNER].seen.some((s) => s.from === about.from && s.sena === about.sena)
        this.hear(HUMAN, about)
        this.soon(TIMING.reply, () => this.say(PARTNER, { speech: known ? 'ya-la-vi' : 'vale' }))
        break
      }
      case 'delegate':
        if (!legal.answer || this.delegated) return
        this.delegated = true
        this.say(HUMAN, { speech: 'quieres' })
        this.record({ type: 'say', seat: HUMAN, speech: 'quieres' })
        this.actAt = null
        break
      case 'express': {
        if (this.clock < this.expressAt) return
        this.expressAt = this.clock + EXPRESS.wait
        const to = this.channel.gazeOf(HUMAN)
        this.express(HUMAN, command.id, to ?? (isTreat(command.id) ? PARTNER : null))
        this.answerExpression(command.id, to)
        break
      }
      case 'deal':
        if (this.state.phase !== 'fin-mano' && this.state.phase !== 'fin-chica') return
        this.state = applyAction(this.state, { type: 'deal' })
        this.startHand()
        break
      case 'play':
        if (!ready || !legal.play) return
        this.apply({ type: 'play', seat: HUMAN, card: command.card })
        break
      case 'bet':
        if (!ready || !legal.bet) return
        this.apply({ type: 'bet', seat: HUMAN })
        break
      case 'answer':
        if (!legal.answer || this.delegated) return
        this.apply({ type: 'answer', seat: HUMAN, answer: command.answer })
        break
      case 'al-ver':
        if (!legal.alVer) return
        this.apply({ type: 'al-ver', seat: HUMAN, play: command.play })
        break
    }
    this.publish()
  }

  /** Avanza el reloj de la mesa. Quien la use decide cuándo pausar. */
  tick(ms: number): void {
    this.clock += ms / this.pace
    if (!this.handOver()) {
      this.moveEyes()
      this.makeSenas()
      this.noticeSenas(ms / this.pace)
      this.followSena()
    }
    const due = this.later.filter((x) => x.at <= this.clock)
    this.later = this.later.filter((x) => x.at > this.clock)
    due.forEach((x) => x.run())
    if (this.clock >= this.holdUntil) {
      this.heldRound = null
      this.botTurn()
    }
    this.bubbles = this.bubbles.filter((b) => b.until > this.clock)
    this.publish()
  }

  // ── Mano ────────────────────────────────────────────────────────────────

  private skillOf = (seat: Seat): Skill => this.skills[seat - 1]

  /** El compañero del humano no se hace de rogar, sea cual sea su nivel. */
  private senaDelay = (seat: Seat): number => (seat === HUMAN ? 0 : seat === PARTNER ? TIMING.partnerDelay : this.skillOf(seat).senaDelay)

  private handOver = () => this.state.phase.startsWith('fin')

  private startHand(): void {
    this.channel.clear()
    this.senaAt.clear()
    // Al reanudar, la mano en curso ya puede estar en el registro.
    this.recording = this.hands.at(-1)?.handNumber === this.state.handNumber
    if (!this.recording && isUntouched(this.state)) {
      this.hands = [...this.hands, startHandLog(this.state)]
      this.recording = true
    }
    this.heldRound = null
    this.actAt = null
    this.delegated = false
    this.phraseFor = [null, null, null, null]
    this.later = []
    this.signing = null
    this.senaReply = null
    // Al seguir una mano ya empezada, cada uno recuerda las señas que vio y las que hizo.
    const past = this.recording ? this.hands.at(-1)!.events.filter((e) => e.type === 'sena') : []
    this.minds = this.state.hand.cards.map((cards, seat) => ({
      seen: past.filter((e) => e.seenBy.includes(seat)).map((e) => ({ from: e.seat, sena: e.sena })),
      plan: honestSenas(cards).slice(0, 2).filter((s) => !past.some((e) => e.seat === seat && e.sena === s)),
      nextGazeAt: 0, watching: { id: 0, left: 0 }, tell: null, nodUntil: 0,
      nextSenaAt: this.clock + TIMING.deal + 300 + this.random() * this.senaDelay(seat),
      decoy: seat !== HUMAN && this.random() < this.skillOf(seat).falseSena,
    }))
    this.treats = []
    this.offerTreat()
    this.told = []
    if (this.recording) this.hands.at(-1)!.events.forEach((e) => { if (e.type === 'aviso') { this.hear(e.seat, e.about); if (e.seat === PARTNER) this.believe(e.about) } })
    this.senaTimeOpen = this.state.hand.rounds[0].plays.length === 0
    this.holdUntil = this.clock + TIMING.deal
    // Si abre un bot, deja un momento para las señas antes de la primera carta.
    if (this.state.hand.turn !== HUMAN && this.senaTimeOpen) this.holdUntil += TIMING.senaWindow
  }

  private apply(action: SeatAction): void {
    const before = this.state
    this.announce(action)
    this.minds.forEach((m) => { m.tell = null })
    if (action.type === 'bet' || (action.type === 'answer' && action.answer === 'subir')) this.giveAway(action.seat)
    this.state = applyAction(before, action)
    this.record(action)
    this.actAt = null
    this.delegated = false
    if (this.handOver()) this.remarkOnHand(before, action)
    if (action.type !== 'play') return
    this.senaTimeOpen = false
    const played = this.state.hand.rounds[before.hand.rounds.length - 1]
    if (played.winner !== null) {
      this.heldRound = played
      this.phraseFor.fill(null)
      this.holdUntil = this.clock + TIMING.roundPause
      if (!this.handOver()) this.remarkOnRound(played)
    }
  }

  /** El humano no necesita más tiempo: se acaba el turno de señas o se recoge la ronda. */
  private hurry(): void {
    if (this.waiting() === null) return
    this.holdUntil = this.clock
    if (this.senaTimeOpen) this.senaTimeOpen = false
  }

  private waiting(): 'senas' | 'ronda' | null {
    if (this.clock >= this.holdUntil || this.state.phase !== 'jugar') return null
    if (this.heldRound) return 'ronda'
    return this.holdUntil - this.clock <= TIMING.senaWindow && this.state.hand.turn !== HUMAN ? 'senas' : null
  }

  private record(event: LogEvent): void {
    if (this.recording) this.hands = appendEvent(this.hands, event)
  }

  private announce(action: SeatAction): void {
    const { hand } = this.state
    if (action.type === 'bet') this.say(action.seat, { bet: hand.bet + 1 })
    if (action.type === 'answer') this.say(action.seat, action.answer === 'subir' ? { bet: hand.pending!.level + 1 } : { speech: action.answer })
    if (action.type === 'al-ver') this.say(action.seat, { speech: action.play ? 'jugamos' : 'a-casa' })
  }

  private say(seat: Seat, what: { speech: Speech } | { bet: number } | { about: SeenSena } | { express: ExpressionId; to: Seat | null }, ms: number = TIMING.bubble): void {
    // Lo que se dice no tapa el grito de la apuesta.
    this.bubbles = [...this.bubbles.filter((b) => b.seat !== seat || ('bet' in b && !('bet' in what))), { id: ++this.bubbleId, seat, ...what, until: this.clock + ms }]
  }

  private soon(ms: number, run: () => void): void {
    this.later.push({ at: this.clock + ms, run })
  }

  // ── Conversación ────────────────────────────────────────────────────────

  /** El compañero contesta a tu consigna. Si dice que va, va. */
  private answerPhrase(phrase: Phrase): void {
    const { hand } = this.state
    const { plays } = hand.rounds[hand.rounds.length - 1]
    let reply: Reply = 'voy'
    if (phrase === 'voy-a-ti') reply = 'vale'
    else if (plays.some((p) => p.seat === PARTNER)) reply = 'ya-he-tirado'
    else if (phrase === 'mata' && Math.max(...hand.cards[PARTNER].map(strength)) <= Math.max(0, ...plays.map((p) => strength(p.card)))) reply = 'no-puedo'
    this.phraseFor[PARTNER] = reply === 'voy' ? phrase : null
    this.soon(TIMING.reply, () => this.say(PARTNER, { speech: reply }))
  }

  /** Señas de los rivales que has visto y aún no has contado. */
  private tellable(): SeenSena[] {
    if (this.handOver()) return []
    return this.minds[HUMAN].seen.filter((s) => teamOf(s.from) !== teamOf(HUMAN) && !this.told.some((x) => x.from === s.from && x.sena === s.sena))
  }

  /** Lo dicho en voz alta llega a tu compañero, pero también al del rival, que se entera si era verdad. */
  private hear(speaker: Seat, { from, sena, sure }: SeenSena): void {
    this.told = [...this.told, { from, sena }]
    const mate = this.minds[partnerOf(speaker, 4)], same = (s: SeenSena) => s.from === from && s.sena === sena
    // Lo que ya vio con sus ojos no lo cambia; lo que solo creía haber visto de ese rival, sí.
    if (sure ? !mate.seen.some(same) : true) mate.seen = [...mate.seen.filter((s) => !same(s) && (sure || s.from !== from || !s.sure || s.sure === 'seguro')), { from, sena, told: true, ...(sure && { sure }) }]
    if (isHonest(sena, this.state.hand.cards[from])) this.remember(partnerOf(from, 4), { from, sena })
  }

  private get sight(): Sight | null { const { sight } = this.styles[PARTNER - 1]; return sight === undefined ? PLAIN_SIGHT : sight }
  /** Lo pendiente que está tu compañero de los rivales. Es suyo: se nota en cualquier liga. */
  private get alert(): number { return this.sight ? 0.5 + 0.48 * this.sight.eye : this.skillOf(PARTNER).attention }

  /** A tu compañero le llama la atención un movimiento y se gira: si no te está mirando a ti, llega a ver el final de la seña. */
  private catchEye(from: Seat, until: number): void {
    const busy = this.channel.isMutual(PARTNER, HUMAN) || this.channel.gazeOf(PARTNER) === from
    if (!this.sight || busy || this.glance() >= this.alert) return
    const [min, spread] = TIMING.turn
    this.soon(min + this.glance() * spread, () => {
      if (this.channel.isMutual(PARTNER, HUMAN)) return
      this.channel.look(PARTNER, from)
      this.minds[PARTNER].nextGazeAt = Math.max(this.minds[PARTNER].nextGazeAt, until)
    })
  }

  /** Lo que tu compañero cree haberle visto a un rival: según su ojo y lo que dure la seña, acierta o se confunde. */
  private glimpse(id: number, { from, sena }: SeenSena, ms: number, sight: Sight): void {
    const read = readSena(sena, ms, this.channel.gazeOf(partnerOf(from, 4)) !== from, sight, possible(viewFor(this.state, PARTNER)), this.glance)
    if (!read) return
    if (read.sena === sena) this.markSeen(id, PARTNER)
    const about = { from, ...read }
    if (!this.believe(about)) return
    const { handNumber } = this.state, [min, spread] = TIMING.comment
    const comment = () => {
      // Lo que ya se ha dicho o ya se ha jugado no hace falta contarlo.
      if (this.handOver() || this.state.handNumber !== handNumber || this.told.some((x) => x.from === from && x.sena === about.sena) || !possible(viewFor(this.state, HUMAN)).includes(about.sena)) return
      // No se pisa a sí mismo, salvo que solo estuviera saludando o convidando.
      if (this.bubbles.some((b) => b.seat === PARTNER && !('express' in b))) return this.soon(TIMING.commentAgain, comment)
      this.say(PARTNER, { about }, TIMING.callout)
      this.record({ type: 'aviso', seat: PARTNER, about })
      this.hear(PARTNER, about)
    }
    this.soon(min + this.glance() * spread, comment)
  }

  /** Falso si tu compañero ya lo sabía. */
  private believe(about: SeenSena): boolean {
    const { seen } = this.minds[PARTNER]
    if (seen.some((s) => s.from === about.from && s.sena === about.sena)) return false
    seen.push(about)
    return true
  }

  private remark(seat: Seat, speech: Remark, likely: number): void {
    if (seat !== HUMAN && this.random() < likely * this.skillOf(seat).talk) this.soon(TIMING.remark, () => this.say(seat, { speech }))
  }

  /** Tu compañero celebra una ronda que has ganado con una carta grande. */
  private remarkOnRound({ winner, plays }: Round): void {
    const best = plays.reduce((a, b) => (strength(b.card) > strength(a.card) ? b : a))
    if (winner === teamOf(HUMAN) && best.seat === HUMAN && strength(best.card) >= 10) this.remark(PARTNER, 'bien', 0.5)
  }

  /** Lo que se comenta al acabar la mano. Aquí ya no hay nada que esconder. */
  private remarkOnHand(before: GameState, action: SeatAction): void {
    const { winner, reason, points } = this.state.hand.result!
    if (winner === null) return
    if (reason === 'no-quiero') {
      const by = before.hand.pending!.by
      const right = likelyWinner(before) !== teamOf(action.seat)
      if (right) this.remark(by === HUMAN ? PARTNER : by, by === HUMAN ? 'gana' : 'buena-retirada', teamOf(by) === teamOf(HUMAN) ? 0.4 : 2)
      else this.remark(by, 'farol', 0.8)
      return
    }
    const voice = (team: number) => [0, 1, 2, 3].filter((s) => s !== HUMAN && teamOf(s) === team).at(points % 2 ? 0 : -1)!
    const heat = points >= 3 ? 0.8 : 0.25
    this.remark(voice(winner), 'gana', heat)
    this.remark(voice(1 - winner), 'pierde', heat * 0.6)
  }

  // ── Expresiones ─────────────────────────────────────────────────────────
  // Solo usan el azar de `chat` y nunca miran las cartas: no dicen nada de la mano ni la cambian.

  private express(seat: Seat, id: ExpressionId, to: Seat | null): void {
    this.say(seat, { express: id, to })
    if (isTreat(id) && to !== null) this.treats = [...this.treats.filter((x) => x.to !== to), { id: this.bubbleId, item: id, from: seat, to }]
  }

  /** Un bot se expresa si no está hablando ya ni se le está escapando un gesto delator, que no se debe tapar. */
  private botExpress(seat: Seat, id: ExpressionId, to: Seat): void {
    if (this.handOver() || this.minds[seat].tell) return
    const mine = this.bubbles.find((b) => b.seat === seat)
    if (!mine) this.express(seat, id, to)
    // Si está contando una seña, primero la acaba: un convite se agradece aunque sea un poco más tarde.
    else if ('about' in mine) this.soon(mine.until - this.clock, () => this.botExpress(seat, id, to))
  }

  /** Contesta aquel a quien miras; si no miras a nadie, tu compañero y a veces un rival. Los más habladores, más. */
  private answerExpression(id: ExpressionId, to: Seat | null): void {
    const answer = (seat: Seat, likely: number) => {
      // Un convite se agradece siempre.
      if (this.chat() >= (isTreat(id) ? 1 : likely * Math.max(0.5, this.skillOf(seat).talk))) return
      const options = EXPRESSIONS[id][seat === PARTNER ? 'friend' : 'rival']
      const reply = options[Math.floor(this.chat() * options.length)]
      this.soon(EXPRESS.reply[0] + this.chat() * EXPRESS.reply[1], () => this.botExpress(seat, reply, HUMAN))
    }
    if (to !== null) return answer(to, to === PARTNER ? EXPRESS.partner : EXPRESS.rival)
    answer(PARTNER, EXPRESS.partner)
    if (!isTreat(id)) answer(this.chat() < 0.5 ? 1 : 3, EXPRESS.aside)
  }

  /** De vez en cuando alguien convida al empezar una mano que no sea la primera. */
  private offerTreat(): void {
    const seat = 1 + Math.floor(this.chat() * 3)
    if (this.hands.length < 2 || this.chat() >= EXPRESS.treat * 3 * this.skillOf(seat).talk) return
    const others = [0, 1, 2, 3].filter((s) => s !== seat), to = others[Math.floor(this.chat() * 3)]
    const items = expressionsOf('convite') as TreatId[], item = items[Math.floor(this.chat() * items.length)]
    this.soon(EXPRESS.treatAt[0] + this.chat() * EXPRESS.treatAt[1], () => this.botExpress(seat, item, to))
  }

  // ── Bots ────────────────────────────────────────────────────────────────

  /** Bot al que espera el juego, o `null` si espera al humano o a nadie. */
  private waitingBot(): Seat | null {
    const { phase, hand } = this.state
    if (this.handOver()) return null
    if (phase === 'jugar') return hand.turn === HUMAN ? null : hand.turn
    if (viewFor(this.state, HUMAN).legal[phase === 'responder' ? 'answer' : 'alVer']) return this.delegated ? PARTNER : null
    if (phase === 'responder') return (hand.pending!.by + 1) % 4
    return 1
  }

  private botTurn(): void {
    const seat = this.waitingBot()
    this.maybeSpeak()
    if (seat === null) return
    if (this.actAt === null) {
      const [min, spread] = THINK[this.difficulty(seat)]
      this.actAt = this.clock + (min + this.random() * spread) * this.skillOf(seat).pace
      return
    }
    if (this.clock < this.actAt) return
    this.apply(decide(this.knowledge(seat), this.skillOf(seat), this.random, this.obeyed(seat)))
  }

  /** Con una sola carta no hay nada que pensar; con la mano en el filo, sí. */
  private difficulty(seat: Seat): keyof typeof THINK {
    const { phase, hand } = this.state
    const deciding = phase === 'responder' || phase === 'al-ver'
    if (!deciding && (new Set(hand.cards[seat].map(strength)).size === 1 || this.phraseFor[seat])) return 'obvio'
    const p = winChance(this.knowledge(seat), 60, this.random)
    if (deciding) return p > 0.35 && p < 0.7 ? 'dudoso' : 'normal'
    return p < 0.12 || p > 0.95 ? 'obvio' : 'normal'
  }

  /** Al apostar, a cada uno se le puede escapar su gesto o su frase. Los mejores lo dominan, y a veces lo hacen sin motivo. */
  private giveAway(seat: Seat): void {
    if (seat === HUMAN) return
    const { tell, falseTell, tellTimes, tellMs, tellAloud } = this.skillOf(seat)
    const p = winChance(this.knowledge(seat), 120, this.random)
    const reason = this.styles[seat - 1].shows === 'farol' ? p < BLUFFING : p > STRONG
    if (this.random() >= (reason ? tell : falseTell)) return
    if (this.random() < tellAloud) {
      const { handNumber } = this.state
      this.soon(TIMING.aloud, () => { if (this.state.phase === 'responder' && this.state.handNumber === handNumber && this.state.hand.pending!.by === seat) this.say(seat, { speech: 'delata' }) })
      return
    }
    const from = this.clock + TELL.from[0] + this.random() * TELL.from[1]
    this.minds[seat].tell = { from, until: from + tellMs, times: tellTimes }
  }

  private isTelling(seat: Seat): boolean {
    const { tell } = this.minds[seat]
    if (!tell || seat === HUMAN) return false
    if (this.clock >= tell.until && tell.times > 1) {
      const from = this.clock + TELL.every
      this.minds[seat].tell = { from, until: from + this.skillOf(seat).tellMs, times: tell.times - 1 }
      return false
    }
    return this.clock >= tell.from && this.clock < tell.until
  }

  private knowledge(seat: Seat): Knowledge {
    return { view: viewFor(this.state, seat), senas: this.minds[seat].seen, rivalTrust: this.skillOf(seat).rivalTrust, betRead: this.skillOf(seat).betRead }
  }

  private obeyed(seat: Seat): Phrase | null {
    const phrase = this.phraseFor[seat]
    if (!phrase || phrase === 'voy-a-ti') return null
    // Lo que tu compañero te ha prometido, lo cumple.
    return seat === PARTNER || this.random() < 0.9 ? phrase : null
  }

  /** A veces un bot orienta en voz alta a su compañero cuando a este le toca jugar. */
  private maybeSpeak(): void {
    const { hand, phase } = this.state
    if (phase !== 'jugar') return
    const round = hand.rounds[hand.rounds.length - 1]
    const speaker = partnerOf(hand.turn, 4)
    const key = `${this.state.handNumber}:${hand.rounds.length}:${teamOf(speaker)}`
    if (speaker === HUMAN || this.spokenRound === key || round.plays.some((p) => p.seat === speaker)) return
    this.spokenRound = key
    const mine = Math.max(...hand.cards[speaker].map(strength))
    const top = Math.max(0, ...round.plays.map((p) => strength(p.card)))
    const roll = this.random() / this.skillOf(speaker).talk
    const phrase: Phrase | null = mine >= 12 && mine > top && roll < 0.35 ? 'ven-a-mi' : mine <= 6 && roll < 0.15 ? 'mata' : null
    if (!phrase) return
    this.say(speaker, { speech: phrase })
    this.record({ type: 'say', seat: speaker, speech: phrase })
    this.phraseFor[hand.turn] = phrase
  }

  // ── Miradas y señas ─────────────────────────────────────────────────────

  private makeSena(seat: Seat, sena: SenaId, ms: number): number {
    const id = this.channel.emit(seat, sena, this.clock + ms)
    this.record({ type: 'sena', seat, sena, seenBy: [] })
    if (this.recording) this.senaAt.set(id, this.hands.at(-1)!.events.length - 1)
    return id
  }

  /** Sueltas la seña. Cuanto más breve, más discreta, pero también tu compañero la puede perder. */
  private endSena(): void {
    const { signing } = this
    if (!signing?.held) return
    signing.held = false
    const tap = this.skillOf(PARTNER).id === 'aprendiz' ? HAND_SENA.easyTap : HAND_SENA.tap
    const pressed = this.clock - signing.from
    this.channel.endAt(HUMAN, signing.from + (pressed < HAND_SENA.press ? tap : Math.max(HAND_SENA.min, pressed)))
  }

  /** Avisa de si tu compañero captó tu seña: asiente si le miras y, si no, te lo dice. */
  private followSena(): void {
    // Mientras mantienes la seña el aviso no se ve: su tiempo empieza a contar al soltarla.
    if (this.senaReply && this.channel.own(HUMAN, this.clock)) this.senaReply.until = this.clock + TIMING.replyShown
    if (this.senaReply && this.clock >= this.senaReply.until) this.senaReply = null
    if (!this.signing || this.signing.seen || this.channel.own(HUMAN, this.clock)) return
    this.signing = null
    this.senaReply = { state: 'perdida', until: this.clock + TIMING.replyShown }
  }

  private confirmSena(): void {
    if (this.signing) this.signing.seen = true
    this.soon(TIMING.reply, () => {
      this.senaReply = { state: 'vista', until: this.clock + TIMING.replyShown }
      if (this.channel.gazeOf(HUMAN) === PARTNER) { this.minds[PARTNER].nodUntil = this.clock + TIMING.nod; this.channel.look(PARTNER, HUMAN) }
      else this.say(PARTNER, { speech: 'visto' })
    })
  }

  private markSeen(id: number, by: Seat): void {
    const at = this.senaAt.get(id)
    if (at !== undefined) this.hands = markSeen(this.hands, at, by)
  }

  private moveEyes(): void {
    for (const seat of [1, 2, 3]) {
      const mind = this.minds[seat]
      const partner = partnerOf(seat, 4)
      // El compañero te devuelve la mirada si le buscas.
      if (seat === PARTNER && this.channel.gazeOf(HUMAN) === PARTNER && mind.plan.length) {
        this.channel.look(seat, HUMAN)
        continue
      }
      if (this.clock < mind.nextGazeAt) continue
      const others = [0, 1, 2, 3].filter((s) => s !== seat && s !== partner)
      const roll = this.random()
      const sought = seat === PARTNER && this.channel.gazeOf(HUMAN) === PARTNER
      const toPartner = sought ? 0.8 : mind.plan.length ? 0.6 : 0.35
      this.channel.look(seat, roll < toPartner ? partner : roll < 0.9 ? others[Math.floor(this.random() * 2)] : null)
      mind.nextGazeAt = this.clock + 700 + this.random() * 1300
    }
  }

  private makeSenas(): void {
    for (const seat of [1, 2, 3]) {
      const mind = this.minds[seat]
      if (this.clock < mind.nextSenaAt || this.channel.own(seat, this.clock)) continue
      const partner = partnerOf(seat, 4)
      const { senaMs, guard } = this.skillOf(seat)
      const cards = this.state.hand.cards[seat]
      const watchers = this.channel.watchersOf(seat)
      const spied = watchers.some((w) => w !== partner)
      let sena: SenaId
      if (mind.decoy && spied && !watchers.includes(partner)) {
        // Engaña solo a quien espía: su compañero no la ve.
        const lies = SENAS.filter((s) => !isHonest(s.id, cards))
        sena = lies[Math.floor(this.random() * lies.length)].id
        mind.decoy = false
      } else {
        // Una carta ya jugada no se anuncia.
        mind.plan = mind.plan.filter((s) => isHonest(s, cards))
        if (!mind.plan.length || !this.channel.isMutual(seat, partner)) continue
        if (spied && this.random() < guard) {
          const [min, spread] = TIMING.holdBack
          mind.nextSenaAt = this.clock + min + this.random() * spread
          continue
        }
        sena = mind.plan.shift()!
      }
      this.makeSena(seat, sena, senaMs)
      if (teamOf(seat) !== teamOf(PARTNER)) this.catchEye(seat, this.clock + senaMs)
      // La segunda seña también puede esperar.
      mind.nextSenaAt = this.clock + senaMs + TIMING.senaGap + (this.random() * this.senaDelay(seat)) / 2
      // Mantiene la mirada mientras hace la seña.
      mind.nextGazeAt = Math.max(mind.nextGazeAt, this.clock + senaMs)
    }
  }

  private noticeSenas(ms: number): void {
    const mine = this.channel.perceive(HUMAN, this.clock)
    if (mine) { this.markSeen(mine.id, HUMAN); this.remember(HUMAN, mine) }
    for (const seat of [1, 2, 3]) {
      const seen = this.channel.perceive(seat, this.clock)
      const mind = this.minds[seat]
      if (!seen) continue
      if (seen.id !== mind.watching.id) mind.watching = { id: seen.id, left: this.effort(seat, seen.from) }
      if (mind.watching.left < 0) continue
      mind.watching.left -= ms
      if (mind.watching.left >= 0) continue
      if (seat === PARTNER && this.sight && teamOf(seen.from) !== teamOf(PARTNER)) { this.glimpse(seen.id, seen, seen.until - this.clock, this.sight); continue }
      this.markSeen(seen.id, seat)
      this.remember(seat, seen)
      if (seat === PARTNER && seen.from === HUMAN) this.confirmSena()
    }
  }

  private remember(seat: Seat, { from, sena }: SeenSena): void {
    const { seen } = this.minds[seat]
    const known = seen.findIndex((s) => s.from === from && s.sena === sena)
    if (known < 0) seen.push({ from, sena })
    // Verla quita las dudas de lo que solo se había oído.
    else if (seen[known].told) seen[known] = { from, sena }
  }

  /** Tiempo que `seat` tiene que ver una seña de `from` para captarla. Las del humano duran lo que él quiera, así que cuentan. */
  private effort(seat: Seat, from: Seat): number {
    const friend = teamOf(from) === teamOf(seat)
    const attention = seat === PARTNER && !friend ? this.alert : this.skillOf(seat).attention
    if (this.random() >= (friend ? Math.max(0.95, attention) : attention)) return Infinity
    if (from !== HUMAN) return 0
    return friend ? 150 + this.random() * 450 : 300 + this.random() * 900 * (1.3 - attention)
  }

  private askSena(): void {
    if (this.handOver()) return
    const mind = this.minds[PARTNER]
    mind.plan = honestSenas(this.state.hand.cards[PARTNER]).slice(0, 2)
    mind.nextSenaAt = this.clock + 350
    this.channel.look(HUMAN, PARTNER)
  }

  // ── Publicación ─────────────────────────────────────────────────────────

  private publish(): void {
    const { rounds } = this.state.hand
    const gaze = this.channel.gazeOf(HUMAN)
    const last = rounds[rounds.length - 1]
    const next: TableSnapshot = {
      view: viewFor(this.state, HUMAN),
      shownRound: this.heldRound ?? last,
      canAct: this.clock >= this.holdUntil,
      senaTime: this.senaTimeOpen && this.state.phase !== 'al-ver',
      gaze,
      watched: gaze === null ? null : { seat: gaze, lookingAt: this.channel.gazeOf(gaze), sena: this.channel.perceive(HUMAN, this.clock)?.sena ?? null, tell: this.isTelling(gaze), nod: this.minds[gaze].nodUntil > this.clock },
      mySena: this.channel.own(HUMAN, this.clock)?.sena ?? null,
      senaReply: this.senaReply?.state ?? null,
      seen: [...this.minds[HUMAN].seen],
      tellable: this.tellable(),
      waiting: this.waiting(),
      bubbles: this.bubbles.map(({ until, ...bubble }) => (void until, bubble)),
      treats: this.treats,
      canExpress: this.clock >= this.expressAt,
      delegated: this.delegated,
    }
    if (this.snapshot && JSON.stringify(next) === JSON.stringify(this.snapshot)) return
    this.snapshot = next
    this.listeners.forEach((l) => l())
  }
}
