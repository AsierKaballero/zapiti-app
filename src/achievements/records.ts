import { teamOf, type Seat } from '../engine'
import { replayHand, type HandLog } from '../history/log'
import type { RuleSet } from '../engine'

/** Marcas personales que no se pueden deducir del ranking. Solo suben. */
export interface Records {
  /** Chinos de la mano más cara que has ganado. */
  hand: number
}
export const NO_RECORDS: Records = { hand: 0 }

/** Actualiza las marcas con una partida terminada. */
export function recordMarks(r: Records, rules: RuleSet, log: readonly HandLog[], me: Seat): Records {
  const won = log.flatMap((h) => { const { result } = replayHand(rules, h).at(-1)!.after.hand; return result?.winner === teamOf(me) ? [result.points] : [] })
  return { ...r, hand: Math.max(r.hand, ...won) }
}
