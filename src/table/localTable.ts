import { decide, SKILLS, type Knowledge, type Phrase, type SeenSena, type Skill, type TableSkills } from '../ai'
import {
  applyAction, createGame, createRandom, honestSenas, isHonest, partnerOf, SENAS, strength, teamOf, viewFor,
  type GameState, type Random, type Round, type RuleSet, type Seat, type SeatAction, type SenaId,
} from '../engine'
import { appendEvent, isUntouched, markSeen, startHandLog, type HandLog, type LogEvent } from '../history/log'
import type { Bubble, TableClient, TableCommand, TableSnapshot } from './client'
import { SenaChannel } from './senaChannel'

const HUMAN: Seat = 0
const PARTNER: Seat = 2

export const PHRASES: Record<Phrase, string> = { 'ven-a-mi': '¡Ven a mí!', 'voy-a-ti': 'Voy a ti', mata: '¡Mata!' }

/** Ritmo de la mesa en ms, antes de aplicar la velocidad elegida. */
const TIMING = { deal: 900, senaWindow: 4200, roundPause: 1700, think: [800, 1700], bubble: 2100, humanSena: 1300, senaGap: 450, partnerDelay: 1500, holdBack: [900, 1000] } as const

export interface LocalTableOptions {
  /** Nivel de cada bot: asientos 1, 2 y 3. */
  skills: TableSkills
  seed: number
  rules?: Partial<RuleSet>
  /** Lo que se grita en cada nivel de apuesta. */
  calls: readonly string[]
  /** 1 = normal; menos es más rápido. */
  pace?: number
  /** Partida guardada. */
  resume?: GameState
  /** Registro de la partida guardada. */
  log?: readonly HandLog[]
}

interface BotMind {
  seen: SeenSena[]
  /** Señas pendientes de hacer a su compañero. */
  plan: SenaId[]
  nextGazeAt: number
  nextSenaAt: number
  /** Le queda por hacer una seña falsa en esta mano. */
  decoy: boolean
  /** Última seña ya valorada, para no tirar los dados en cada instante. */
  judged: number
}

/** Mesa local: un humano (asiento 0) y tres bots. El tiempo entra por `tick`. */
export class LocalTable implements TableClient {
  private readonly skills: TableSkills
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
  private readonly calls: readonly string[]

  constructor(options: LocalTableOptions) {
    this.skills = options.skills
    this.calls = options.calls
    this.pace = options.pace ?? 1
    this.random = createRandom(options.seed ^ 0x5eed)
    this.state = options.resume ?? createGame({ seed: options.seed, rules: { ...options.rules, players: 4 } })
    this.hands = options.log ?? []
    this.channel = new SenaChannel(4)
    this.minds = []
    this.startHand()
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
        if (!this.handOver()) this.makeSena(HUMAN, command.sena, TIMING.humanSena)
        break
      case 'ask-sena':
        this.askSena()
        break
      case 'say':
        if (this.state.phase !== 'jugar') return
        this.say(HUMAN, PHRASES[command.phrase])
        this.record({ type: 'say', seat: HUMAN, speech: command.phrase })
        this.phraseFor[PARTNER] = command.phrase
        break
      case 'delegate':
        if (!legal.answer || this.delegated) return
        this.delegated = true
        this.say(HUMAN, '¿Quieres?')
        this.record({ type: 'say', seat: HUMAN, speech: 'quieres' })
        this.actAt = null
        break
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
      this.noticeSenas()
    }
    if (this.clock >= this.holdUntil) {
      this.heldRound = null
      this.botTurn()
    }
    this.bubbles = this.bubbles.filter((b) => b.until > this.clock)
    this.publish()
  }

  // ── Mano ────────────────────────────────────────────────────────────────

  private skillOf = (seat: Seat): Skill => SKILLS[this.skills[seat - 1]]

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
    this.minds = this.state.hand.cards.map((cards, seat) => ({
      seen: [], plan: honestSenas(cards).slice(0, 2), nextGazeAt: 0, judged: 0,
      nextSenaAt: this.clock + TIMING.deal + 300 + this.random() * this.senaDelay(seat),
      decoy: seat !== HUMAN && this.random() < this.skillOf(seat).falseSena,
    }))
    this.senaTimeOpen = this.state.hand.rounds[0].plays.length === 0
    this.holdUntil = this.clock + TIMING.deal
    // Si abre un bot, deja un momento para las señas antes de la primera carta.
    if (this.state.hand.turn !== HUMAN && this.senaTimeOpen) this.holdUntil += TIMING.senaWindow
  }

  private apply(action: SeatAction): void {
    const before = this.state
    this.announce(action)
    this.state = applyAction(before, action)
    this.record(action)
    this.actAt = null
    this.delegated = false
    if (action.type !== 'play') return
    this.senaTimeOpen = false
    const played = this.state.hand.rounds[before.hand.rounds.length - 1]
    if (played.winner !== null) {
      this.heldRound = played
      this.phraseFor.fill(null)
      this.holdUntil = this.clock + TIMING.roundPause
    }
  }

  private record(event: LogEvent): void {
    if (this.recording) this.hands = appendEvent(this.hands, event)
  }

  private announce(action: SeatAction): void {
    const { hand } = this.state
    if (action.type === 'bet') this.say(action.seat, this.calls[hand.bet + 1])
    if (action.type === 'answer') this.say(action.seat, action.answer === 'subir' ? this.calls[hand.pending!.level + 1] : action.answer === 'quiero' ? '¡Quiero!' : 'No quiero')
    if (action.type === 'al-ver') this.say(action.seat, action.play ? '¡Jugamos!' : 'Nos vamos a casa')
  }

  private say(seat: Seat, text: string): void {
    this.bubbles = [...this.bubbles.filter((b) => b.seat !== seat), { id: ++this.bubbleId, seat, text, until: this.clock + TIMING.bubble }]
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
      const [min, max] = TIMING.think
      this.actAt = this.clock + min + this.random() * (max - min)
      return
    }
    if (this.clock < this.actAt) return
    this.apply(decide(this.knowledge(seat), this.skillOf(seat), this.random, this.obeyed(seat)))
  }

  private knowledge(seat: Seat): Knowledge {
    return { view: viewFor(this.state, seat), senas: this.minds[seat].seen, rivalTrust: this.skillOf(seat).rivalTrust, betRead: this.skillOf(seat).betRead }
  }

  private obeyed(seat: Seat): Phrase | null {
    const phrase = this.phraseFor[seat]
    return phrase && phrase !== 'voy-a-ti' && this.random() < 0.9 ? phrase : null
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
    const roll = this.random()
    const phrase: Phrase | null = mine >= 12 && mine > top && roll < 0.35 ? 'ven-a-mi' : mine <= 6 && roll < 0.15 ? 'mata' : null
    if (!phrase) return
    this.say(speaker, PHRASES[phrase])
    this.record({ type: 'say', seat: speaker, speech: phrase })
    this.phraseFor[hand.turn] = phrase
  }

  // ── Miradas y señas ─────────────────────────────────────────────────────

  private makeSena(seat: Seat, sena: SenaId, ms: number): void {
    const id = this.channel.emit(seat, sena, this.clock + ms)
    this.record({ type: 'sena', seat, sena, seenBy: [] })
    if (this.recording) this.senaAt.set(id, this.hands.at(-1)!.events.length - 1)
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
      const toPartner = mind.plan.length ? 0.6 : 0.35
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
      // La segunda seña también puede esperar.
      mind.nextSenaAt = this.clock + senaMs + TIMING.senaGap + (this.random() * this.senaDelay(seat)) / 2
      // Mantiene la mirada mientras hace la seña.
      mind.nextGazeAt = Math.max(mind.nextGazeAt, this.clock + senaMs)
    }
  }

  private noticeSenas(): void {
    const mine = this.channel.perceive(HUMAN, this.clock)
    if (mine) this.markSeen(mine.id, HUMAN)
    for (const seat of [1, 2, 3]) {
      const seen = this.channel.perceive(seat, this.clock)
      const mind = this.minds[seat]
      if (!seen || seen.id === mind.judged) continue
      mind.judged = seen.id
      const { attention } = this.skillOf(seat)
      const chance = teamOf(seen.from) === teamOf(seat) ? Math.max(0.95, attention) : attention
      if (this.random() >= chance) continue
      this.markSeen(seen.id, seat)
      if (!mind.seen.some((s) => s.from === seen.from && s.sena === seen.sena)) mind.seen.push({ from: seen.from, sena: seen.sena })
    }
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
      watched: gaze === null ? null : { seat: gaze, lookingAt: this.channel.gazeOf(gaze), sena: this.channel.perceive(HUMAN, this.clock)?.sena ?? null },
      mySena: this.channel.own(HUMAN, this.clock)?.sena ?? null,
      bubbles: this.bubbles.map(({ id, seat, text }) => ({ id, seat, text })),
      delegated: this.delegated,
    }
    if (this.snapshot && JSON.stringify(next) === JSON.stringify(this.snapshot)) return
    this.snapshot = next
    this.listeners.forEach((l) => l())
  }
}
