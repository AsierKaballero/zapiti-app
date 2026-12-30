import type { Phrase } from '../ai'
import type { CardId, PlayerView, Round, Seat, SenaId } from '../engine'

/** Lo que se ve del único jugador al que miras. */
export interface Watched {
  seat: Seat
  /** A quién mira él, o `null` si mira la mesa. */
  lookingAt: Seat | null
  sena: SenaId | null
}

/** Lo que se dice en voz alta. Viaja como dato: cada jugador lo lee en su idioma. */
export type Speech = Phrase | 'quieres' | 'quiero' | 'no-quiero' | 'jugamos' | 'a-casa'
/** Una frase, o el nivel de apuesta que se grita. */
export type Bubble = { id: number; seat: Seat } & ({ speech: Speech } | { bet: number })

/** Estado que pinta la interfaz: la vista legal del jugador y lo que percibe de la mesa. */
export interface TableSnapshot {
  view: PlayerView
  /** Ronda sobre el tapete: se mantiene un momento al completarse. */
  shownRound: Round
  /** Falso mientras se reparte o se recoge una ronda. */
  canAct: boolean
  /** Abierto al empezar la mano, antes de la primera carta. */
  senaTime: boolean
  gaze: Seat | null
  watched: Watched | null
  mySena: SenaId | null
  bubbles: Bubble[]
  /** Se ha delegado la respuesta en el compañero. */
  delegated: boolean
}

export type TableCommand =
  | { type: 'play'; card: CardId }
  | { type: 'bet' }
  | { type: 'answer'; answer: 'quiero' | 'no-quiero' | 'subir' }
  | { type: 'al-ver'; play: boolean }
  | { type: 'deal' }
  | { type: 'look'; at: Seat | null }
  | { type: 'sena'; sena: SenaId }
  | { type: 'ask-sena' }
  | { type: 'say'; phrase: Phrase }
  | { type: 'delegate' }

/**
 * Frontera entre la interfaz y quien dirige la partida. `LocalTable` la cumple
 * con bots; una mesa online la cumpliría hablando con un servidor que ejecute
 * el mismo motor. La interfaz no nota la diferencia.
 */
export interface TableClient {
  getSnapshot(): TableSnapshot
  subscribe(listener: () => void): () => void
  send(command: TableCommand): void
}
