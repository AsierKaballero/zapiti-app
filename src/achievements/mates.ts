import type { CharacterId } from '../content/characters'
import { calloutsOf } from '../history/callouts'
import type { HandLog } from '../history/log'

/** Lo jugado de pareja con alguien. `calls`: señas que contó sin dudar; `right`: las que eran verdad. */
export interface Mate { games: number; won: number; calls: number; right: number }
export type MateState = Partial<Record<CharacterId, Mate>>

const BLANK: Mate = { games: 0, won: 0, calls: 0, right: 0 }
export const mateOf = (state: MateState, id: CharacterId): Mate => ({ ...BLANK, ...state[id] })

export function recordMate(state: MateState, id: CharacterId, hands: readonly HandLog[], won: boolean): MateState {
  const m = mateOf(state, id), calls = hands.flatMap((h) => calloutsOf(h, 0)).filter((c) => c.about.sure !== 'quiza')
  return { ...state, [id]: { games: m.games + 1, won: m.won + (won ? 1 : 0), calls: m.calls + calls.length, right: m.right + calls.filter((c) => c.verdict === 'acierto').length } }
}
