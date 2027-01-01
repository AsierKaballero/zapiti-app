import { expect, it } from 'vitest'
import { CHARACTERS } from '../content/characters'
import { RIVALS } from '../content/neighbours'
import { LEAGUES } from '../ranking/leagues'
import { filesOf, nearby } from './cast'

it('se guardan los rivales de la liga y de la siguiente, pero no todos', () => {
  LEAGUES.forEach(({ id }, i) => expect(nearby(id)).toEqual(expect.arrayContaining([...RIVALS[id], ...RIVALS[LEAGUES[Math.min(i + 1, LEAGUES.length - 1)].id]])))
  expect(nearby('bronce').length).toBeLessThan(CHARACTERS.length)
})
it('cada personaje tiene su modelo y un retrato por gesto', () => {
  for (const { id } of CHARACTERS) expect(filesOf(id), id).toHaveLength(10)
})
