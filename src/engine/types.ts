import type { CardId } from './cards'
import type { RuleSet } from './rules'

/** Asiento, en el orden de juego (sentido antihorario). */
export type Seat = number
export type Team = 0 | 1
export type Pair<T> = [T, T]

export interface Play { seat: Seat; card: CardId }

export interface Round {
  plays: Play[]
  /** `null` mientras se juega; `tie` si empatan las parejas. */
  winner: Team | 'tie' | null
  /** Asiento de la carta ganadora o, si hay empate, del último que empató. */
  bestSeat: Seat | null
}

export interface Hand {
  mano: Seat
  /** Cartas que le quedan a cada asiento. */
  cards: CardId[][]
  rounds: Round[]
  turn: Seat
  /** Nivel de apuesta aceptado (índice de `BETS`). */
  bet: number
  /** Última pareja que subió: no puede volver a subir ella. */
  lastRaiser: Team | null
  /** Apuesta cantada y pendiente de respuesta. */
  pending: { level: number; by: Seat } | null
  result: HandResult | null
}

export type HandEnd = 'rondas' | 'no-quiero' | 'a-casa' | 'empate'
export interface HandResult { winner: Team | null; points: number; reason: HandEnd }

export type Phase = 'al-ver' | 'jugar' | 'responder' | 'fin-mano' | 'fin-chica' | 'fin-partida'

export interface GameState {
  rules: RuleSet
  rng: number
  phase: Phase
  scores: Pair<number>
  chicas: Pair<number>
  handNumber: number
  hand: Hand
}

export type Answer = 'quiero' | 'no-quiero' | 'subir'
export type SeatAction = Exclude<Action, { type: 'deal' }>
export type Action =
  | { type: 'play'; seat: Seat; card: CardId }
  | { type: 'bet'; seat: Seat }
  | { type: 'answer'; seat: Seat; answer: Answer }
  | { type: 'al-ver'; seat: Seat; play: boolean }
  /** Reparte la siguiente mano. */
  | { type: 'deal' }

/** Lo que un asiento puede saber. Es lo único que reciben la interfaz y los bots. */
export interface PlayerView {
  seat: Seat
  rules: RuleSet
  phase: Phase
  scores: Pair<number>
  chicas: Pair<number>
  handNumber: number
  cards: CardId[]
  cardCounts: number[]
  mano: Seat
  dealer: Seat
  rounds: Round[]
  turn: Seat
  bet: number
  stake: number
  lastRaiser: Team | null
  pending: Hand['pending']
  result: HandResult | null
  legal: LegalActions
}

export interface LegalActions {
  play: boolean
  bet: boolean
  answer: boolean
  raise: boolean
  alVer: boolean
}
