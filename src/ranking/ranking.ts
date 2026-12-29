import type { SkillId } from '../ai'
import { SKILLS } from '../ai'

export interface MatchRecord { at: string; skill: SkillId; won: boolean; chicas: [number, number]; delta: number; rating: number }
export interface RankingState { rating: number; matches: MatchRecord[] }

export const INITIAL_RANKING: RankingState = { rating: 800, matches: [] }
const K = 40
const KEEP = 200

/** Puntuación Elo contra una pareja de bots del nivel dado. */
export function eloDelta(rating: number, opponent: number, won: boolean): number {
  const expected = 1 / (1 + 10 ** ((opponent - rating) / 400))
  return Math.round(K * ((won ? 1 : 0) - expected)) || (won ? 1 : -1)
}

export function recordMatch(state: RankingState, m: Pick<MatchRecord, 'at' | 'skill' | 'won' | 'chicas'>): RankingState {
  const rating = Math.max(100, state.rating + eloDelta(state.rating, SKILLS[m.skill].rating, m.won))
  const record: MatchRecord = { ...m, delta: rating - state.rating, rating }
  return { rating, matches: [record, ...state.matches].slice(0, KEEP) }
}

export interface LadderEntry { name: string; rating: number; you: boolean }

/** Vecinos ficticios de la clasificación local. Online se sustituyen por jugadores reales. */
const NEIGHBOURS: readonly [string, number][] = [
  ['Tía Vitoria', 1620], ['Eusebio', 1540], ['Candela', 1460], ['Ovidio', 1380], ['Remedios', 1300], ['Fermín', 1210],
  ['Nazaria', 1130], ['Quico', 1060], ['Lucía', 990], ['Anselmo', 920], ['Pilar', 860], ['Jacinto', 760], ['Rufino', 690],
]

export function ladder(name: string, rating: number): LadderEntry[] {
  const all = [...NEIGHBOURS.map(([n, r]) => ({ name: n, rating: r, you: false })), { name, rating, you: true }]
  return all.sort((a, b) => b.rating - a.rating || Number(b.you) - Number(a.you))
}
