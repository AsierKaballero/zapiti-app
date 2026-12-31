import { expect, it } from 'vitest'
import { createGame, viewFor, type Round } from '../engine'
import { brilliant, finale, tension } from './mood'

const view = { ...viewFor(createGame({ seed: 1, rules: { players: 4 } }), 0), phase: 'jugar' as const }

it('la expectación sube con lo apostado y baja al acabar', () => {
  expect([1, 3, 6, 12].map((stake) => tension({ ...view, stake }))).toEqual([0, 1, 2, 3])
  expect(tension({ ...view, stake: 12, phase: 'fin-mano' })).toBe(0)
})

it('solo depende de lo que ve toda la mesa: con otras cartas en la mano da lo mismo', () => {
  expect(tension({ ...view, stake: 6, cards: [] })).toBe(tension({ ...view, stake: 6 }))
})

it('celebra la mata que tapa una carta buena, no la que sale sola', () => {
  const round = (...cards: string[]) => ({ plays: cards.map((card, seat) => ({ card, seat })), winner: null }) as unknown as Round
  expect(brilliant(round('4-bastos'))).toBeNull()
  expect(brilliant(round('3-oros', '4-bastos'))).toBe('4-bastos')
  expect(brilliant(round('4-bastos', '3-oros'))).toBeNull()
})

it('una retirada pequeña no se aplaude y una mano grande sí', () => {
  const end = (reason: string, points: number) => finale({ ...view, phase: 'fin-mano', result: { winner: 0, reason, points } as never })
  expect(end('no-quiero', 1)?.force).toBe(0)
  expect(end('rondas', 9)!.force).toBeGreaterThan(end('rondas', 3)!.force)
})
