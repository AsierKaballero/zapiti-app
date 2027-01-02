import type { RuleSet } from '../engine'
import { SKILLS, topRival, type SkillId, type TableSkills } from '../ai'
import { compareTiers, moveTier, tierAt, tierOf } from './leagues'

export interface MatchRecord { at: string; skill: SkillId; won: boolean; chicas: [number, number]; delta: number; rating: number; abandoned?: boolean }
/** Todas las partidas jugadas. Abandonar se cuenta aparte, aunque puntúe como derrota. */
export interface Totals { won: number; lost: number; abandoned: number }
export interface RankingState {
  rating: number
  /** Escalón actual (`Tier.id`). Se guarda porque depende del camino: hay margen antes de bajar. */
  tier: string
  /** El más alto alcanzado, para futuros logros y recompensas. */
  best: string
  /** Victorias seguidas ahora mismo. Se guarda aparte porque el historial se recorta. */
  streak: number
  bestStreak: number
  /** Puntos en el mejor momento. */
  peak: number
  /** Como la racha, se guarda aparte del historial, que se recorta. */
  totals: Totals
  matches: MatchRecord[]
}

export const START_RATING = 800
export const INITIAL_RANKING: RankingState = { rating: START_RATING, tier: tierAt(START_RATING).id, best: tierAt(START_RATING).id, streak: 0, bestStreak: 0, peak: START_RATING, totals: { won: 0, lost: 0, abandoned: 0 }, matches: [] }
const K = 40
/** Lo máximo que quita una derrota: así, una sola nunca te baja recién ascendido. */
const MARGIN = K
const KEEP = 200

/** Fuerza a batir: la de los rivales, corregida por lo que ayuda o estorba tu compañero. */
export function challenge([right, partner, left]: TableSkills): number {
  return SKILLS[right].rating + SKILLS[left].rating - SKILLS[partner].rating
}

/** Una partida rápida depende más de la suerte: vale la mitad. */
export const matchWeight = (rules: RuleSet): number => (rules.handLimit ? 0.5 : 1)

/** Puntuación Elo contra una pareja de la fuerza dada. */
export function eloDelta(rating: number, opponent: number, won: boolean, weight = 1): number {
  const expected = 1 / (1 + 10 ** ((opponent - rating) / 400))
  return Math.round(K * weight * ((won ? 1 : 0) - expected)) || (won ? 1 : -1)
}

export function recordMatch(state: RankingState, { skills, weight, ...m }: Pick<MatchRecord, 'at' | 'won' | 'chicas' | 'abandoned'> & { skills: TableSkills; weight?: number }): RankingState {
  const rating = Math.max(100, state.rating + eloDelta(state.rating, challenge(skills), m.won, weight))
  const record: MatchRecord = { ...m, skill: topRival(skills), delta: rating - state.rating, rating }
  const tier = moveTier(tierOf(state), rating, MARGIN)
  const best = tierOf({ rating: state.rating, tier: state.best })
  const streak = m.won ? state.streak + 1 : 0
  return { ...state, rating, streak, bestStreak: Math.max(state.bestStreak, streak), peak: Math.max(state.peak, rating), totals: count(state.totals, m), tier: tier.id, best: compareTiers(tier, best) > 0 ? tier.id : best.id, matches: [record, ...state.matches].slice(0, KEEP) }
}

/** Puntos ganados fuera de las partidas, como en el reto diario. No cuentan como partida ni tocan la racha. */
export function awardPoints(state: RankingState, points: number): RankingState {
  const rating = state.rating + Math.max(0, points)
  const tier = moveTier(tierOf(state), rating, MARGIN)
  const best = tierOf({ rating: state.rating, tier: state.best })
  return { ...state, rating, peak: Math.max(state.peak, rating), tier: tier.id, best: compareTiers(tier, best) > 0 ? tier.id : best.id }
}

/** Racha actual y mejor racha de un historial, de la partida más reciente a la más antigua. */
function streaksOf(matches: readonly MatchRecord[]): Pick<RankingState, 'streak' | 'bestStreak'> {
  let streak = 0
  let bestStreak = 0
  for (const { won } of matches.toReversed()) {
    streak = won ? streak + 1 : 0
    bestStreak = Math.max(bestStreak, streak)
  }
  return { streak, bestStreak }
}

function count(totals: Totals, { won, abandoned }: Pick<MatchRecord, 'won' | 'abandoned'>): Totals {
  const how = abandoned ? 'abandoned' : won ? 'won' : 'lost'
  return { ...totals, [how]: totals[how] + 1 }
}
export const playedIn = ({ won, lost, abandoned }: Totals): number => won + lost + abandoned
/** Parte de las partidas ganadas, de 0 a 1. Un abandono cuenta como no ganada. `null` sin partidas. */
export const winRate = (totals: Totals): number | null => (playedIn(totals) ? totals.won / playedIn(totals) : null)

/** Completa un ranking guardado antes de que hubiera ligas, rachas o recuento. `left`: fechas de las partidas que se sabe que se abandonaron. */
export function completeRanking(saved: Pick<RankingState, 'rating' | 'matches'> & Partial<RankingState>, left: readonly string[] = []): RankingState {
  const top = Math.max(saved.rating, ...saved.matches.map((m) => m.rating))
  const totals = () => saved.matches.reduce((t, m) => count(t, { won: m.won, abandoned: m.abandoned ?? left.includes(m.at) }), INITIAL_RANKING.totals)
  return { ...streaksOf(saved.matches), ...saved, peak: saved.peak ?? top, totals: saved.totals ?? totals(), tier: saved.tier ?? tierAt(saved.rating).id, best: saved.best ?? tierAt(top).id }
}

export interface LadderEntry { name: string; rating: number; you: boolean }

/** Vecinos ficticios de la clasificación local, en el orden en que aparecen en las ligas. Online se sustituyen por jugadores reales. */
const NEIGHBOURS: readonly [string, number][] = [
  ['Eusebio', 1870], ['Candela', 1790], ['Don Evaristo', 1700], ['Casilda', 1600], ['Saturnina', 1480], ['Zacarías', 1340], ['Nazaria', 1230],
  ['Nico', 1130], ['Fermín', 1050], ['Remedios', 960], ['Ovidio', 910], ['Vitoria', 860], ['Tío Bernabé', 760],
]

export function ladder(name: string, rating: number): LadderEntry[] {
  const all = [...NEIGHBOURS.map(([n, r]) => ({ name: n, rating: r, you: false })), { name, rating, you: true }]
  return all.sort((a, b) => b.rating - a.rating || Number(b.you) - Number(a.you))
}
