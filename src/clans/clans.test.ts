import { expect, it } from 'vitest'
import type { Dossier, DossierState } from '../achievements/dossier'
import { CHARACTERS, type CharacterId } from '../content/characters'
import { DECK } from '../engine'
import { clanNews, CLANS, clanOf, giftsOf, membersOf, relatives } from './clans'

const met: Dossier = { games: 1, won: 0, tells: 0, said: 0, solo: 0 }, done: Dossier = { games: 2, won: 1, tells: 3, said: 1, solo: 1 }
const state = (ids: CharacterId[], d: Dossier): DossierState => Object.fromEntries(ids.map((id) => [id, d]))

it('nadie está en dos familias y todos existen', () => {
  const all = CLANS.flatMap(membersOf)
  expect(new Set(all).size).toBe(all.length)
  expect(all.every((id) => CHARACTERS.some((c) => c.id === id))).toBe(true)
  const gifts = CLANS.flatMap((c) => c.gifts.map((g) => g.id))
  expect(new Set(gifts).size).toBe(gifts.length)
})

it('los regalos llegan con la mitad, con todos y con las fichas completas', () => {
  const [olivar] = CLANS, ids = membersOf(olivar), names = (s: DossierState) => giftsOf(s).map((g) => g.id)
  expect(names(state(ids.slice(0, 2), met))).toEqual([])
  expect(names(state(ids.slice(0, 3), met))).toEqual(['tinajas'])
  expect(names(state(ids, met))).toEqual(['tinajas', 'vareo'])
  expect(names(state(ids, done))).toEqual(['tinajas', 'vareo', 'cuatro-de-antes'])
  expect(clanNews(state(ids.slice(0, 2), met), state(ids.slice(0, 3), met))).toEqual({ met: ['amparo'], gifts: ['tinajas'] })
})

it('entre todas las familias reúnen la baraja antigua entera, sin repetir', () => {
  const cards = CLANS.flatMap((c) => c.gifts.flatMap((g) => g.cards ?? []))
  expect(cards.toSorted()).toEqual(DECK.toSorted())
})

it('reconoce a los parientes que se sientan juntos', () => {
  expect(relatives(['vitoria', 'nico', 'tome'])).toEqual({ clan: 'olivar', ids: ['vitoria', 'tome'] })
  expect(relatives(['vitoria', 'nico', 'ovidio'])).toBeNull()
  expect(relatives(['vitoria', 'nico', 'rocio'])?.clan).toBe('fragua')
  expect(clanOf('eusebio')?.id).toBe('monte')
})
