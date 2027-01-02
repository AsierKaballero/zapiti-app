import type { Phrase, SeenSena } from '../ai'
import { applyAction, openHand, type GameState, type HandStart, type RuleSet, type Seat, type SeatAction, type SenaId } from '../engine'

/** Todo lo que pasa en una mano, en orden: jugadas, señas y lo que se dice. */
export type LogEvent =
  | SeatAction
  /** `seenBy`: quiénes la captaron. */
  | { type: 'sena'; seat: Seat; sena: SenaId; seenBy: readonly Seat[] }
  | { type: 'say'; seat: Seat; speech: Phrase | 'quieres' }
  /** Cuenta en voz alta a su compañero una seña que ha visto, o cree haber visto, a un rival. */
  | { type: 'aviso'; seat: Seat; about: SeenSena }

/** Lo que mueve la partida, a diferencia de señas y palabras. */
export const isPlayed = (event: LogEvent): event is SeatAction => event.type !== 'sena' && event.type !== 'say' && event.type !== 'aviso'

/** Reparto inicial y sucesos. El motor reconstruye el resto. */
export interface HandLog extends Omit<HandStart, 'rules'> { events: readonly LogEvent[] }

export const startHandLog = ({ scores, chicas, handNumber, hand }: GameState): HandLog => ({ scores, chicas, handNumber, mano: hand.mano, cards: hand.cards, events: [] })

/** Mano recién repartida, sin jugadas ni apuestas. */
export const isUntouched = ({ phase, hand }: GameState): boolean =>
  (phase === 'al-ver' || phase === 'jugar') && hand.lastRaiser === null && hand.rounds[0].plays.length === 0

/** Añade un suceso a la última mano, sin modificar el registro recibido. */
export function appendEvent(hands: readonly HandLog[], event: LogEvent): readonly HandLog[] {
  const last = hands[hands.length - 1]
  return [...hands.slice(0, -1), { ...last, events: [...last.events, event] }]
}

/** Anota que alguien captó la seña que ocupa la posición `at` de la última mano. */
export function markSeen(hands: readonly HandLog[], at: number, by: Seat): readonly HandLog[] {
  const last = hands[hands.length - 1]
  const event = last.events[at]
  if (event.type !== 'sena' || event.seenBy.includes(by)) return hands
  const events = last.events.map((e, i) => (i === at ? { ...event, seenBy: [...event.seenBy, by] } : e))
  return [...hands.slice(0, -1), { ...last, events }]
}

/** Un paso del repaso. El primero es el reparto y no tiene suceso. */
export interface Step { event: LogEvent | null; before: GameState; after: GameState }

/** Manos ya reconstruidas: un registro no cambia, y el momento clave, los logros y el repaso miran los mismos. */
const replayed = new WeakMap<HandLog, { rules: RuleSet; steps: readonly Step[] }>()

/** Reconstruye la mano paso a paso con el motor. Lanza `IllegalAction` si el registro no cuadra con las reglas. */
export function replayHand(rules: RuleSet, log: HandLog): readonly Step[] {
  const known = replayed.get(log)
  if (known?.rules === rules) return known.steps
  let state = openHand({ ...log, rules })
  const steps: Step[] = [{ event: null, before: state, after: state }]
  for (const event of log.events) {
    const before = state
    if (isPlayed(event)) state = applyAction(state, event)
    steps.push({ event, before, after: state })
  }
  replayed.set(log, { rules, steps })
  return steps
}
