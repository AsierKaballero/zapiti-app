import type { GameState } from '../engine'
import type { HandLog } from '../history/log'
import { CHALLENGE_KINDS, dayOf, MAX_STARS } from './daily'

/** Avance en los retos diarios. Los premios se deducen de aquí. */
export interface DailyState {
  /** Día del reto empezado más reciente. */
  day: string | null
  /** Estrellas de cada mano jugada ese día. */
  stars: readonly number[]
  /** Mano a medias, para seguir donde estaba. */
  current: { state: GameState; log: readonly HandLog[] } | null
  /** Último día que sumó a la racha, días seguidos y mejor racha. */
  last: string | null
  streak: number
  best: number
  /** Estrellas de siempre y días con todas. */
  total: number
  perfect: number
}

export const NO_DAILY: DailyState = { day: null, stars: [], current: null, last: null, streak: 0, best: 0, total: 0, perfect: 0 }
export const FULL_DAY = CHALLENGE_KINDS.length * MAX_STARS

const dayBefore = (day: string): string => { const [y, m, d] = day.split('-').map(Number); return dayOf(new Date(y, m - 1, d - 1, 12)) }

/** Prepara el reto de `day`: si es otro que el guardado, empieza de cero. */
export const openDay = (s: DailyState, day: string): DailyState => (s.day === day ? s : { ...s, day, stars: [], current: null })
export const isDone = (s: DailyState): boolean => s.stars.length === CHALLENGE_KINDS.length
export const sum = (stars: readonly number[]): number => stars.reduce((a, b) => a + b, 0)

/** Si hoy ya no queda ninguna mano y no se consiguió ninguna. */
const failed = (s: DailyState, day: string): boolean => s.day === day && isDone(s) && s.last !== day

/** Racha que sigue viva hoy: se pierde al saltarse un día o al fallarlo entero. */
export const liveStreak = (s: DailyState, day: string): number => (!failed(s, day) && (s.last === day || s.last === dayBefore(day)) ? s.streak : 0)

/** `empezar`: no hay racha. `en-juego`: hay, y hoy falta sumar. `sumado`: hoy ya cuenta. `fallado`: hoy ya no puede contar. */
export type DayStatus = 'empezar' | 'en-juego' | 'sumado' | 'fallado'
export const dayStatus = (s: DailyState, day: string): DayStatus => (s.last === day ? 'sumado' : failed(s, day) ? 'fallado' : liveStreak(s, day) ? 'en-juego' : 'empezar')

/** Anota una mano. El día suma a la racha con la primera que se consigue: jugar sin conseguir ninguna no vale. */
export function addStars(s: DailyState, earned: number): DailyState {
  if (isDone(s) || !s.day) return s
  const next: DailyState = { ...s, stars: [...s.stars, earned], current: null, total: s.total + earned }
  if (sum(next.stars) === FULL_DAY) next.perfect++
  if (!sum(next.stars) || s.last === s.day) return next
  const streak = liveStreak(s, s.day) + 1
  return { ...next, last: s.day, streak, best: Math.max(s.best, streak) }
}

/** Puntos de ranking al completar el día: uno por estrella y hasta siete por la racha. */
export const dailyPoints = (s: DailyState): number => sum(s.stars) + (sum(s.stars) ? Math.min(7, s.streak - 1) : 0)
