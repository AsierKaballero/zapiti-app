import { expect, it } from 'vitest'
import { CHARACTERS } from './characters'
import { joinedIn } from './neighbours'
import { eyeOf, MAX_EYE, sightOf, temperOf } from './partners'

const average = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

it('la experiencia crece con la liga en la que aparece cada uno', () => {
  const eyes = (['bronce', 'oro', 'bellota', 'jalama'] as const).map((l) => average(joinedIn(l).map((id) => sightOf(id).eye)))
  expect(eyes).toEqual(eyes.toSorted((a, b) => a - b))
})

it('hay compañeros de todos los ojos y de todos los caracteres', () => {
  expect(new Set(CHARACTERS.map((c) => eyeOf(c.id)))).toEqual(new Set(Array.from({ length: MAX_EYE }, (_, i) => i + 1)))
  expect(new Set(CHARACTERS.map((c) => temperOf(c.id))).size).toBe(3)
})
