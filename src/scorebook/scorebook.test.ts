import { describe, expect, it } from 'vitest'
import { decodeMatch, encodeMatch, standings, tally, type Entry, type Match } from './scorebook'

const e = (team: 0 | 1, ...points: number[]): Entry[] => points.map((p) => ({ team, points: p }))
const match = (over: Partial<Match> = {}): Match => ({
  id: 'x', startedAt: '2026-12-29T10:00:00.000Z', finishedAt: null, names: ['Peña Ñu', 'Los de Acebo'], target: 30, chicasToWin: 2, event: 'San Blas', entries: [], ...over,
})

describe('anotador', () => {
  it('cierra chicas y partida', () => {
    const t = tally(match({ entries: [...e(0, 15, 9), ...e(1, 3), ...e(0, 6), ...e(1, 1), ...e(0, 30)] }))
    expect(t).toEqual({ scores: [0, 0], chicas: [2, 0], finished: [[30, 3], [30, 1]], winner: 0 })
  })
  it('el enlace conserva la partida, con acentos', () => {
    const m = match({ entries: [...e(0, 3, 1), ...e(1, 12)] })
    expect(decodeMatch(encodeMatch(m))).toEqual(m)
  })
  it('rechaza enlaces rotos', () => {
    for (const bad of ['', '%%%', btoa('{}'), btoa('[1]')]) expect(decodeMatch(bad)).toBeNull()
  })
  it('clasifica un torneo', () => {
    const a = match({ entries: e(0, 30, 30) })
    const b = match({ names: ['Los de Acebo', 'Hoyos'], entries: e(0, 30, 30) })
    const other = match({ event: '', entries: e(1, 30, 30) })
    expect(standings([a, b, other], 'San Blas').map((s) => [s.name, s.won, s.played])).toEqual([['Peña Ñu', 1, 1], ['Los de Acebo', 1, 2], ['Hoyos', 0, 1]])
  })
})
