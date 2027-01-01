import { expect, it } from 'vitest'
import { CHARACTERS } from '../content/characters'

it('hay un recuerdo fotografiado para cada vecino', () => {
  const photos = Object.keys(import.meta.glob('../ui/recuerdos/*.webp')).map((f) => f.match(/(\w+)\.webp$/)![1])
  expect(photos.toSorted()).toEqual(CHARACTERS.map((c) => c.id).toSorted())
})
