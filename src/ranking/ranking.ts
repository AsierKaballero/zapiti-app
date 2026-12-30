import type { RuleSet } from '../engine'
import { SKILLS, topRival, type SkillId, type TableSkills } from '../ai'
import { compareTiers, moveTier, tierAt, tierOf } from './leagues'

export interface MatchRecord { at: string; skill: SkillId; won: boolean; chicas: [number, number]; delta: number; rating: number }
export interface RankingState {
  rating: number
  /** Escalón actual (`Tier.id`). Se guarda porque depende del camino: hay margen antes de bajar. */
  tier: string
  /** El más alto alcanzado, para futuros logros y recompensas. */
  best: string
  matches: MatchRecord[]
}

export const START_RATING = 800
export const INITIAL_RANKING: RankingState = { rating: START_RATING, tier: tierAt(START_RATING).id, best: tierAt(START_RATING).id, matches: [] }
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

export function recordMatch(state: RankingState, { skills, weight, ...m }: Pick<MatchRecord, 'at' | 'won' | 'chicas'> & { skills: TableSkills; weight?: number }): RankingState {
  const rating = Math.max(100, state.rating + eloDelta(state.rating, challenge(skills), m.won, weight))
  const record: MatchRecord = { ...m, skill: topRival(skills), delta: rating - state.rating, rating }
  const tier = moveTier(tierOf(state), rating, MARGIN)
  const best = tierOf({ rating: state.rating, tier: state.best })
  return { rating, tier: tier.id, best: compareTiers(tier, best) > 0 ? tier.id : best.id, matches: [record, ...state.matches].slice(0, KEEP) }
}

/** Completa un ranking guardado antes de que hubiera ligas. */
export function withLeague(saved: Omit<RankingState, 'tier' | 'best'> & Partial<RankingState>): RankingState {
  const top = Math.max(saved.rating, ...saved.matches.map((m) => m.rating))
  return { ...saved, tier: saved.tier ?? tierAt(saved.rating).id, best: saved.best ?? tierAt(top).id }
}

export interface LadderEntry { name: string; rating: number; you: boolean }

/** Vecinos ficticios de la clasificación local. Online se sustituyen por jugadores reales. */
const NEIGHBOURS: readonly [string, number][] = [
  ['Tía Vitoria', 1870], ['Eusebio', 1790], ['Candela', 1715], ['Ovidio', 1640], ['Remedios', 1560], ['Fermín', 1450],
  ['Nazaria', 1340], ['Quico', 1230], ['Lucía', 1120], ['Anselmo', 1010], ['Pilar', 930], ['Jacinto', 860], ['Rufino', 760],
]

export function ladder(name: string, rating: number): LadderEntry[] {
  const all = [...NEIGHBOURS.map(([n, r]) => ({ name: n, rating: r, you: false })), { name, rating, you: true }]
  return all.sort((a, b) => b.rating - a.rating || Number(b.you) - Number(a.you))
}
