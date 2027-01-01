import type { DailyState } from '../challenge/progress'

/** Tapetes que se ganan con los retos diarios. Se guardan por su nombre: se pueden añadir, no renombrar. */
export const FELT_IDS = ['verde', 'granate', 'azul', 'miel', 'pizarra'] as const
export type FeltId = (typeof FELT_IDS)[number]
type Goal = 'streak' | 'perfect' | 'total'

export const FELTS: Record<FeltId, { color: string; dark: string; goal?: Goal; need: number }> = {
  verde: { color: '#37805a', dark: '#214a38', need: 0 },
  granate: { color: '#8f3036', dark: '#54191f', goal: 'streak', need: 3 },
  azul: { color: '#2f6186', dark: '#1b3a52', goal: 'streak', need: 7 },
  miel: { color: '#a8772a', dark: '#684714', goal: 'perfect', need: 1 },
  pizarra: { color: '#4d5a60', dark: '#2b3338', goal: 'total', need: 60 },
}

export const hasFelt = (id: FeltId, { best, perfect, total }: DailyState): boolean => {
  const { goal, need } = FELTS[id]
  return !goal || { streak: best, perfect, total }[goal] >= need
}
export const earnedFelts = (daily: DailyState): FeltId[] => FELT_IDS.filter((id) => hasFelt(id, daily))
/** El próximo tapete que da la racha, si queda alguno. */
export const nextStreakFelt = (daily: DailyState): FeltId | null => FELT_IDS.find((id) => FELTS[id].goal === 'streak' && !hasFelt(id, daily)) ?? null
/** El elegido, si existe y se ha ganado. */
export const feltFor = (chosen: string, daily: DailyState): FeltId => earnedFelts(daily).find((id) => id === chosen) ?? 'verde'
