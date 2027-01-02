import { describe, expect, it } from 'vitest'
import TIRAS from '../ui/rasgos/tiras.json'
import { cleanTraits, kindsIn, optionsOf, randomTraits, START, SWATCHES, TRAIT_KINDS, TRAIT_TABS, traitsOf, withTrait, type Traits } from './traits'

const MODELS = Object.keys(import.meta.glob('../escena/modelos/*.bin', { query: '?url' })).map((p) => p.split('/').at(-1)!.slice(0, -4))

describe('rasgos del personaje', () => {
  it('todos tienen su apartado, una vez', () => expect(TRAIT_TABS.flatMap(kindsIn).sort()).toEqual([...TRAIT_KINDS].sort()))
  it('todas las opciones que no son un color tienen su muestra: npm run retratos -- rasgos', () =>
    expect(TIRAS).toEqual(Object.fromEntries(TRAIT_KINDS.filter((k) => !SWATCHES[k]).map((k) => [k, optionsOf(k)]))))
  it('los peinados, flequillos, barbas y gafas tienen su modelo', async () => {
    const { BEARDS, FRINGES, GLASSES, HAIRS } = await import('./traits')
    expect([BEARDS, FRINGES, GLASSES, HAIRS].flatMap((t) => Object.values(t)).filter((m) => m !== null && !MODELS.includes(m))).toEqual([])
  })
  it('el personaje propio siempre está completo y conserva lo elegido', () => {
    expect(traitsOf('propio', {})).toEqual(START)
    expect(Object.keys(START)).toEqual(TRAIT_KINDS)
    expect(traitsOf('propio', { propio: { nose: 'aguilena' } })).toEqual({ ...START, nose: 'aguilena' })
  })
  it('lo elegido antes para un vecino se queda igual, sin rasgos de más', () => {
    const old = { skin: 'morena', hair: 'rizado', color: 'pelirrojo', beard: 'barba', glasses: 'redondas' } as const
    expect(traitsOf('ovidio', { ovidio: old })).toEqual(old)
    expect(traitsOf('candela', { ovidio: old })).toBeNull()
  })
  it('lo que no existe se ignora', () => expect(cleanTraits({ nose: 'de-payaso' } as never)).toBeNull())
  it('una cara al azar solo usa opciones que existen', () => {
    for (let i = 0; i < 40; i++) { const t = randomTraits(); expect(cleanTraits(t)).toEqual(t); expect(Object.keys(t)).toEqual(TRAIT_KINDS) }
    expect(cleanTraits(randomTraits(() => .999999))).not.toBeNull()
  })
})

it('un rasgo se pone, se cambia y se quita sin tocar los demás', () => {
  const a = withTrait(withTrait({}, 'hair', 'rizado'), 'glasses', 'redondas')
  expect(withTrait(a, 'hair', 'trenza')).toEqual({ hair: 'trenza', glasses: 'redondas' })
  expect(withTrait(a, 'hair', null)).toEqual({ glasses: 'redondas' })
})

it('lo guardado se limpia de lo que ya no existe y no depende del orden', () => {
  expect(cleanTraits(undefined)).toBeNull()
  expect(cleanTraits({ hair: 'cresta', otro: 1 } as unknown as Traits)).toBeNull()
  expect(JSON.stringify(cleanTraits({ glasses: 'rojas', skin: 'clara' }))).toBe(JSON.stringify(cleanTraits({ skin: 'clara', glasses: 'rojas' })))
})

it('cada clase de rasgo da a elegir', () => {
  for (const k of TRAIT_KINDS) expect(optionsOf(k).length).toBeGreaterThan(2)
})
