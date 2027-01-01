import { MAX_BET, teamOf, type RuleSet, type Seat } from '../engine'
import { replayHand, type HandLog, type Step } from '../history/log'
import { betsOf, wasBluff } from '../history/moment'

/** Una partida terminada, mano a mano. */
interface Played { hands: readonly (readonly Step[])[]; me: Seat; won: boolean }

interface Feat {
  /** Partidas en las que hay que lograrlo para llegar a cada nivel. */
  levels: readonly number[]
  done: (game: Played) => boolean
}

const wonBy = (steps: readonly Step[], me: Seat) => steps[steps.length - 1].after.hand.result?.winner === teamOf(me)

/**
 * Logros por jugadas. Para añadir uno basta con ponerlo aquí y darle texto en `src/i18n/locales`:
 * la pantalla, los niveles y el guardado salen de esta tabla. Se guardan por su nombre: no se renombran.
 */
export const FEATS = {
  farol: {
    levels: [1, 5, 15],
    done: ({ hands, me, won }) => won && hands.some((steps) => {
      const last = betsOf(steps).at(-1)
      return last?.event?.seat === me && steps[steps.length - 1].after.hand.result?.reason === 'no-quiero' && wonBy(steps, me) && wasBluff(last, me)
    }),
  },
  ahorrisi: {
    levels: [1, 5, 15],
    // Las subidas se alternan y solo lo puede cantar una pareja: vale ganar la mano, lo cante quien lo cante.
    done: ({ hands, me }) => hands.some((steps) => wonBy(steps, me) && betsOf(steps).some((s) => s.after.hand.pending?.level === MAX_BET)),
  },
} satisfies Record<string, Feat>

export type FeatId = keyof typeof FEATS
export const FEAT_IDS = Object.keys(FEATS) as FeatId[]
/** En cuántas partidas se ha logrado cada uno. */
export type FeatState = Partial<Record<FeatId, number>>

export const levelOf = (id: FeatId, times = 0): number => FEATS[id].levels.filter((n) => times >= n).length

/** Anota lo logrado en una partida. Cada logro cuenta una vez por partida. */
export function recordFeats(state: FeatState, rules: RuleSet, log: readonly HandLog[], me: Seat, won: boolean): FeatState {
  const game: Played = { hands: log.map((h) => replayHand(rules, h)), me, won }
  return FEAT_IDS.reduce<FeatState>((s, id) => (FEATS[id].done(game) ? { ...s, [id]: (s[id] ?? 0) + 1 } : s), state)
}

/** Los que han subido de nivel entre dos momentos. */
export const levelUps = (before: FeatState, after: FeatState): { id: FeatId; level: number }[] =>
  FEAT_IDS.map((id) => ({ id, level: levelOf(id, after[id]) })).filter(({ id, level }) => level > levelOf(id, before[id]))
