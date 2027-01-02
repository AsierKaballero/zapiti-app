import type { Phrase, SeenSena, Sight, Style } from '../ai'
import type { CardId, PlayerView, Round, Seat, SenaId } from '../engine'
import type { ExpressionId, TreatId } from './expressions'

/** Lo que se ve del único jugador al que miras. */
export interface Watched {
  seat: Seat
  /** A quién mira él, o `null` si mira la mesa. */
  lookingAt: Seat | null
  sena: SenaId | null
  /** Hace su gesto delator. Cuál es, lo sabe quien pinta al personaje. */
  tell: boolean
  /** Asiente: ha captado tu seña. */
  nod: boolean
}

/** Carácter de quien ocupa un asiento, sin nombre ni aspecto. */
export interface TableStyle {
  play: Style
  /** Qué delatan su gesto y su frase: que va de farol o que lleva buena mano. */
  shows: 'farol' | 'juego'
  /** Cómo lee las señas de los rivales cuando juega contigo; `null`, si no las comenta. */
  sight?: Sight | null
}

/** Lo que se dice en voz alta. Viaja como dato: cada jugador lo lee en su idioma. */
export type Speech = Phrase | 'quieres' | 'quiero' | 'no-quiero' | 'jugamos' | 'a-casa' | Reply | Remark
/** Lo que contesta tu compañero a una consigna o a una seña. */
export type Reply = 'voy' | 'vale' | 'ya-la-vi' | 'no-puedo' | 'ya-he-tirado' | 'visto'
/** Comentarios al acabar una ronda o una mano, y `delata`, la frase que se le escapa al apostar. Los de `gana`, `pierde`, `farol` y `delata` los dice cada uno a su manera. */
export type Remark = 'bien' | 'buena-retirada' | 'gana' | 'pierde' | 'farol' | 'delata'
/** Algo a lo que se convida y que se queda sobre la mesa, delante de quien lo recibe. */
export interface Treat { id: number; item: TreatId; from: Seat; to: Seat }
/** Una frase, el nivel de apuesta que se grita, una seña que se cuenta o una expresión, que puede ir para alguien. */
export type Bubble = { id: number; seat: Seat } & ({ speech: Speech } | { bet: number } | { about: SeenSena } | { express: ExpressionId; to: Seat | null })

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
  /** Si tu compañero captó la última seña que hiciste. */
  senaReply: 'vista' | 'perdida' | null
  /** Señas ajenas que has visto en esta mano. */
  seen: readonly SeenSena[]
  /** Las de los rivales que aún puedes contar a tu compañero. */
  tellable: readonly SeenSena[]
  /** Espera que puedes acortar con `hurry`. */
  waiting: 'senas' | 'ronda' | null
  bubbles: Bubble[]
  /** Lo que hay convidado en esta mano: como mucho, una cosa delante de cada uno. */
  treats: readonly Treat[]
  /** Falso durante un momento después de expresar algo. */
  canExpress: boolean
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
  /** Empieza una seña: dura hasta `sena-end`. */
  | { type: 'sena'; sena: SenaId }
  | { type: 'sena-end' }
  /** «Listo»: no hace falta esperar más. */
  | { type: 'hurry' }
  | { type: 'ask-sena' }
  | { type: 'say'; phrase: Phrase }
  /** Cuenta a tu compañero una seña de `tellable`. Lo oye toda la mesa. */
  | { type: 'aviso'; about: SeenSena }
  | { type: 'delegate' }
  /** Una frase, un gesto o un convite para quien miras; si no miras a nadie, el convite es para tu compañero. No cambia el juego. */
  | { type: 'express'; id: ExpressionId }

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
