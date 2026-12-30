import { DECK, strength, type CardId } from './cards'
import { nextRandom, shuffle } from './rng'
import { BETS, DEFAULT_RULES, MAX_BET, type RuleSet } from './rules'
import type { Action, GameState, Hand, HandEnd, LegalActions, Pair, PlayerView, Round, Seat, Team } from './types'

export class IllegalAction extends Error {}

export const teamOf = (seat: Seat): Team => (seat % 2) as Team
export const rivalOf = (team: Team): Team => (1 - team) as Team
/** El compañero que se sienta enfrente (en 2 jugadores, uno mismo). */
export const partnerOf = (seat: Seat, players: number): Seat => (players === 2 ? seat : (seat + 2) % players)

export function createGame(options: { seed: number; rules?: Partial<RuleSet> }): GameState {
  const rules = { ...DEFAULT_RULES, ...options.rules }
  const [value, rng] = nextRandom(options.seed)
  const mano = Math.floor(value * rules.players)
  return deal({ rules, rng, phase: 'jugar', scores: [0, 0], chicas: [0, 0], handNumber: 0, hand: emptyHand(rules, mano) }, mano)
}

const emptyHand = (rules: RuleSet, mano: Seat): Hand => ({
  mano,
  cards: Array.from({ length: rules.players }, () => []),
  rounds: [{ plays: [], winner: null, bestSeat: null }],
  turn: mano,
  bet: 0,
  lastRaiser: null,
  pending: null,
  result: null,
})

function deal(state: GameState, mano: Seat): GameState {
  let rng = state.rng
  const deck = shuffle(DECK, () => {
    const [value, next] = nextRandom(rng)
    rng = next
    return value
  })
  const cards = Array.from({ length: state.rules.players }, (_, i) => deck.slice(i * 3, i * 3 + 3))
  return openHand({ ...state, handNumber: state.handNumber + 1, mano, cards }, rng)
}

/** Lo que define una mano recién repartida: con esto y las jugadas se reconstruye entera. */
export interface HandStart extends Pick<GameState, 'rules' | 'scores' | 'chicas' | 'handNumber'>, Pick<Hand, 'mano' | 'cards'> {}

/** Estado al empezar una mano ya repartida. */
export function openHand({ rules, scores, chicas, handNumber, mano, cards }: HandStart, rng = 0): GameState {
  const next: GameState = { rules, rng, phase: 'jugar', scores, chicas, handNumber, hand: { ...emptyHand(rules, mano), cards } }
  return alVerTeam(next) === null ? next : { ...next, phase: 'al-ver' }
}

const isAlVer = (s: Pick<GameState, 'scores' | 'rules'>, team: Team) => s.scores[team] === s.rules.chicaTarget - 1

/** Con el marcador 29–28 o 29–29 la mano es obligatoria y sin apuestas. */
export const isLocked = (s: Pick<GameState, 'scores' | 'rules'>): boolean =>
  s.rules.lockTightFinish && Math.max(...s.scores) === s.rules.chicaTarget - 1 && Math.min(...s.scores) >= s.rules.chicaTarget - 2

/** Pareja que debe decidir si juega o se va a casa, o `null`. */
export function alVerTeam(s: Pick<GameState, 'scores' | 'rules'>): Team | null {
  if (isLocked(s)) return null
  const team = isAlVer(s, 0) ? 0 : isAlVer(s, 1) ? 1 : null
  // Irse a casa no puede regalar la chica: en ese caso se juega y punto.
  if (team === null || s.scores[rivalOf(team)] + s.rules.alVerFold >= s.rules.chicaTarget) return null
  return team
}

/** Chinos que vale la mano con un nivel de apuesta dado. */
export function stakeAt(s: Pick<GameState, 'scores' | 'rules'>, level: number): number {
  if (level > 0) return BETS[level]
  return isAlVer(s, 0) || isAlVer(s, 1) ? s.rules.alVerStake : BETS[0]
}

/** Nivel sobre el que se sube: el pendiente si lo hay; si no, el aceptado. */
const currentLevel = (hand: Hand) => hand.pending?.level ?? hand.bet

function canRaise(s: GameState, team: Team): boolean {
  return currentLevel(s.hand) < MAX_BET && s.hand.lastRaiser !== team && !isAlVer(s, team) && !isLocked(s)
}

export function legalActions(s: GameState, seat: Seat): LegalActions {
  const team = teamOf(seat)
  const myTurn = s.phase === 'jugar' && s.hand.turn === seat
  const answer = s.phase === 'responder' && teamOf(s.hand.pending!.by) !== team
  return {
    play: myTurn,
    bet: myTurn && canRaise(s, team),
    answer,
    raise: answer && canRaise(s, team),
    alVer: s.phase === 'al-ver' && alVerTeam(s) === team,
  }
}

/** Aplica una acción sin modificar el estado recibido. Lanza `IllegalAction` si no procede. */
export function applyAction(s: GameState, action: Action): GameState {
  if (action.type === 'deal') return dealNext(s)
  const legal = legalActions(s, action.seat)
  const team = teamOf(action.seat)
  const demand = (ok: boolean, why: string) => {
    if (!ok) throw new IllegalAction(why)
  }

  switch (action.type) {
    case 'play':
      demand(legal.play, 'No es su turno')
      demand(s.hand.cards[action.seat].includes(action.card), 'No tiene esa carta')
      return playCard(s, action.seat, action.card)

    case 'bet':
      demand(legal.bet, 'No puede apostar ahora')
      return raise(s, action.seat)

    case 'answer':
      demand(legal.answer, 'No le toca responder')
      if (action.answer === 'quiero') return { ...s, phase: 'jugar', hand: { ...s.hand, bet: s.hand.pending!.level, pending: null } }
      if (action.answer === 'subir') {
        demand(legal.raise, 'No puede subir más')
        return raise(s, action.seat)
      }
      return finishHand(s, rivalOf(team), stakeAt(s, s.hand.pending!.level - 1), 'no-quiero')

    case 'al-ver':
      demand(legal.alVer, 'No está al ver')
      return action.play ? { ...s, phase: 'jugar' } : finishHand(s, rivalOf(team), s.rules.alVerFold, 'a-casa')
  }
}

const raise = (s: GameState, seat: Seat): GameState => ({
  ...s,
  phase: 'responder',
  hand: { ...s.hand, lastRaiser: teamOf(seat), pending: { level: currentLevel(s.hand) + 1, by: seat } },
})

/** Resuelve una ronda completa: carta más alta, o empate si la comparten las dos parejas. */
export function resolveRound(plays: Round['plays']): Pick<Round, 'winner' | 'bestSeat'> {
  const top = Math.max(...plays.map((p) => strength(p.card)))
  const best = plays.filter((p) => strength(p.card) === top)
  const tie = best.some((p) => teamOf(p.seat) !== teamOf(best[0].seat))
  // Entre compañeros con la misma carta abre el primero que la jugó.
  return tie ? { winner: 'tie', bestSeat: best[best.length - 1].seat } : { winner: teamOf(best[0].seat), bestSeat: best[0].seat }
}

/**
 * Ganador de la mano según las rondas ya resueltas, o `null` si sigue.
 * Dos rondas ganan; con un empate manda la primera ronda ganada.
 */
export function handWinner(winners: readonly (Team | 'tie')[], mano: Seat, rules: RuleSet): Team | 'nadie' | null {
  const count = (t: Team) => winners.filter((w) => w === t).length
  for (const t of [0, 1] as const) if (count(t) === 2) return t
  const decided = winners.find((w) => w !== 'tie')
  if (winners.includes('tie') && decided !== undefined) return decided as Team
  if (winners.length < 3) return null
  return rules.allTied === 'mano' ? teamOf(mano) : 'nadie'
}

function playCard(s: GameState, seat: Seat, card: CardId): GameState {
  const cards = s.hand.cards.map((c, i) => (i === seat ? c.filter((x) => x !== card) : c))
  const rounds = [...s.hand.rounds]
  const current = rounds[rounds.length - 1]
  const plays = [...current.plays, { seat, card }]
  if (plays.length < s.rules.players) {
    rounds[rounds.length - 1] = { ...current, plays }
    return { ...s, hand: { ...s.hand, cards, rounds, turn: (seat + 1) % s.rules.players } }
  }

  const outcome = resolveRound(plays)
  rounds[rounds.length - 1] = { plays, ...outcome }
  const played: GameState = { ...s, hand: { ...s.hand, cards, rounds, turn: outcome.bestSeat! } }
  const winner = handWinner(rounds.map((r) => r.winner!), s.hand.mano, s.rules)
  if (winner === 'nadie') return finishHand(played, null, 0, 'empate')
  if (winner !== null) return finishHand(played, winner, stakeAt(s, s.hand.bet), 'rondas')
  rounds.push({ plays: [], winner: null, bestSeat: null })
  return played
}

function finishHand(s: GameState, winner: Team | null, points: number, reason: HandEnd): GameState {
  const scores: Pair<number> = [...s.scores]
  const chicas: Pair<number> = [...s.chicas]
  let phase: GameState['phase'] = 'fin-mano'
  if (winner !== null) {
    scores[winner] = Math.min(s.rules.chicaTarget, scores[winner] + points)
    if (scores[winner] === s.rules.chicaTarget) {
      chicas[winner]++
      phase = chicas[winner] === s.rules.chicasToWin ? 'fin-partida' : 'fin-chica'
    }
  }
  // Partida rápida: decide el último reparto; si hay empate, se reparte otra mano.
  if (phase === 'fin-mano' && s.rules.handLimit && s.handNumber >= s.rules.handLimit && scores[0] !== scores[1]) {
    chicas[scores[0] > scores[1] ? 0 : 1]++
    phase = 'fin-partida'
  }
  return { ...s, phase, scores, chicas, hand: { ...s.hand, result: { winner, points, reason } } }
}

function dealNext(s: GameState): GameState {
  if (s.phase !== 'fin-mano' && s.phase !== 'fin-chica') throw new IllegalAction('La mano no ha terminado')
  const scores: Pair<number> = s.phase === 'fin-chica' ? [0, 0] : s.scores
  return deal({ ...s, scores }, (s.hand.mano + 1) % s.rules.players)
}

/** Proyección del estado para un asiento: nunca incluye cartas ajenas ni la semilla. */
export function viewFor(s: GameState, seat: Seat): PlayerView {
  const { hand } = s
  return {
    seat,
    rules: s.rules,
    phase: s.phase,
    scores: s.scores,
    chicas: s.chicas,
    handNumber: s.handNumber,
    cards: hand.cards[seat],
    cardCounts: hand.cards.map((c) => c.length),
    mano: hand.mano,
    dealer: (hand.mano + s.rules.players - 1) % s.rules.players,
    rounds: hand.rounds,
    turn: hand.turn,
    bet: hand.bet,
    stake: stakeAt(s, hand.bet),
    lastRaiser: hand.lastRaiser,
    pending: hand.pending,
    result: hand.result,
    legal: legalActions(s, seat),
  }
}
