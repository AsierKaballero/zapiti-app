import { expect, it } from 'vitest'
import { NO_DAILY } from '../challenge/progress'
import { earnedFelts, feltFor } from './prizes'

it('los tapetes se ganan con el reto y no se pierden al cortar la racha', () => {
  expect(earnedFelts(NO_DAILY)).toEqual(['verde'])
  expect(earnedFelts({ ...NO_DAILY, best: 7, streak: 0, perfect: 1 })).toEqual(['verde', 'granate', 'azul', 'miel'])
})

it('un tapete sin ganar o desconocido se queda en el verde', () => {
  expect(feltFor('azul', NO_DAILY)).toBe('verde')
  expect(feltFor('dorado', { ...NO_DAILY, best: 9 })).toBe('verde')
  expect(feltFor('granate', { ...NO_DAILY, best: 3 })).toBe('granate')
})
