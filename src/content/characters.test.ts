import { expect, it } from 'vitest'
import { castFor, CHARACTERS } from './characters'

it('cada partida sienta a tres personajes distintos y todos salen alguna vez', () => {
  const vistos = new Set<string>()
  for (let s = 0; s < 200; s++) { const ids = castFor(s * 7919).map((c) => c.id); expect(new Set(ids).size).toBe(3); ids.forEach((id) => vistos.add(id)) }
  expect(vistos.size).toBe(CHARACTERS.length)
})
