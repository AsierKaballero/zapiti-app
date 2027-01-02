import { expect, it } from 'vitest'
import { createGame, createRandom, SENAS, viewFor } from '../engine'
import { clarity, possible, readSena, type Sight } from './sight'
import { SKILL_ORDER, SKILLS } from './skill'

const ALL = SENAS.map((s) => s.id)
const reads = (sight: Sight, ms: number, odd = false) => {
  const random = createRandom(7)
  return Array.from({ length: 2000 }, () => readSena('tres', ms, odd, sight, ALL, random)).filter((r) => r !== null)
}
const rate = <T>(xs: readonly T[], ok: (x: T) => boolean) => xs.filter(ok).length / xs.length
const NOVICE = { eye: 0.25, boast: 0 }, MASTER = { eye: 1, boast: 0 }

it('con mejor ojo se lee mejor, y cuanto más nivel tiene el rival, más cuesta', () => {
  const ms = SKILL_ORDER.map((id) => SKILLS[id].senaMs)
  for (const eye of [0.25, 0.6, 1]) expect(ms.map((x) => clarity(eye, x))).toEqual(ms.map((x) => clarity(eye, x)).toSorted((a, b) => b - a))
  for (const x of ms) expect(clarity(1, x)).toBeGreaterThan(clarity(0.25, x) + 0.15)
})

it('quien dice estar seguro acierta más que quien duda', () => {
  const all = [...reads(NOVICE, 1200), ...reads({ eye: 0.7, boast: 0 }, 1200), ...reads(MASTER, 1200)]
  const right = (sure: string) => rate(all.filter((r) => r.sure === sure), (r) => r.sena === 'tres')
  expect(right('seguro')).toBeGreaterThan(right('creo'))
  expect(right('creo')).toBeGreaterThan(right('quiza'))
})

it('los mejores ven más, aciertan más y lo dicen más seguros', () => {
  const [novice, master] = [reads(NOVICE, 750), reads(MASTER, 750)]
  expect(master.length).toBeGreaterThan(novice.length)
  expect(rate(master, (r) => r.sena === 'tres')).toBeGreaterThan(0.85)
  expect(rate(novice, (r) => r.sena === 'tres')).toBeLessThan(0.65)
  expect(rate(master, (r) => r.sure === 'seguro')).toBeGreaterThan(0.8)
  expect(rate(novice, (r) => r.sure === 'seguro')).toBe(0)
})

it('el carácter cambia lo seguro que se dice, no lo que se acierta', () => {
  const sure = (boast: number) => rate(reads({ eye: 0.6, boast }, 1200), (r) => r.sure === 'seguro')
  expect(sure(0.14)).toBeGreaterThan(sure(0))
  expect(sure(-0.12)).toBeLessThan(sure(0))
  expect(reads({ eye: 0.6, boast: 0.14 }, 1200).map((r) => r.sena)).toEqual(reads({ eye: 0.6, boast: 0 }, 1200).map((r) => r.sena))
})

it('un buen ojo desconfía de una seña que no ve el compañero del rival', () => {
  expect(rate(reads(MASTER, 1200, true), (r) => r.sure === 'quiza')).toBe(1)
  expect(rate(reads(NOVICE, 1200, true), (r) => r.sure === 'quiza')).toBeLessThan(0.9)
})

it('solo se confunde con gestos parecidos y con cartas que aún pueden estar en otras manos', () => {
  expect(new Set(reads(NOVICE, 800).map((r) => r.sena))).toEqual(new Set(['tres', 'dos', 'as']))
  const game = createGame({ seed: 1, rules: { players: 4 } }), view = { ...viewFor(game, 2), cards: ['4-bastos' as const] }
  expect(possible(view)).not.toContain('cuatro')
  expect(readSena('cuatro', 2000, false, MASTER, possible(view), createRandom(1))).toBeNull()
})
