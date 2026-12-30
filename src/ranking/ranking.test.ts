import { describe, expect, it } from 'vitest'
import { sameSkill } from '../ai'
import { DEFAULT_RULES, FORMATS } from '../engine'
import { eloDelta, INITIAL_RANKING, ladder, matchWeight, recordMatch } from './ranking'

const play = (skills: Parameters<typeof recordMatch>[1]['skills'], won: boolean) => recordMatch(INITIAL_RANKING, { at: '', won, chicas: [1, 0], skills }).matches[0]

describe('ranking', () => {
  it('ganar a rivales mejores da más y perder con ellos quita menos', () => {
    expect(play(sameSkill('experto'), true).delta).toBeGreaterThan(play(sameSkill('aprendiz'), true).delta)
    expect(play(sameSkill('experto'), false).delta).toBeGreaterThan(play(sameSkill('aprendiz'), false).delta)
  })
  it('un compañero fuerte hace que la victoria valga menos', () => {
    expect(play(['maestro', 'experto', 'maestro'], true).delta).toBeLessThan(play(['maestro', 'aprendiz', 'maestro'], true).delta)
  })
  it('sitúa al jugador en la clasificación', () => {
    expect(ladder('Asier', 5000)[0].you).toBe(true)
  })
})

it('una partida rápida mueve la mitad de puntos', () => {
  expect(matchWeight({ ...DEFAULT_RULES, ...FORMATS.rapida })).toBe(0.5)
  expect(eloDelta(1000, 1000, true, 0.5)).toBe(eloDelta(1000, 1000, true) / 2)
})
