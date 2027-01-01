import { expect, it } from 'vitest'
import { cleanTraits, optionsOf, TRAIT_KINDS, withTrait, type Traits } from './traits'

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
