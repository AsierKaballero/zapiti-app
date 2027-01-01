import { describe, expect, it } from 'vitest'
import { DECK, parseCard } from '../engine'
import { LEAGUES } from '../ranking/leagues'
import { naipe } from '../ui/naipes'
import { PLACE_IDS, placeFor, resolvePlace, variantOf, VARIANTS } from './places'

describe('escenarios', () => {
  it('cada ascenso de liga cambia de sitio o de luz', () => {
    const seen = LEAGUES.map((l) => JSON.stringify(placeFor(l.id)))
    expect(new Set(seen).size).toBe(LEAGUES.length)
    expect(new Set(LEAGUES.map((l) => placeFor(l.id).id))).toEqual(new Set(PLACE_IDS))
  })
  it('manda el elegido y uno desconocido deja el de la liga', () => {
    expect(resolvePlace('ermita', 'bronce')).toEqual({ id: 'ermita' })
    expect(resolvePlace('campo-tarde', 'bronce')).toEqual({ id: 'campo', dusk: true })
    expect(VARIANTS.map((v) => variantOf(resolvePlace(v, 'bronce')))).toEqual(VARIANTS)
    expect(resolvePlace(undefined, 'bronce')).toEqual({ id: 'bar' })
    expect(resolvePlace('luna', 'olivo')).toEqual({ id: 'olivar', dusk: true })
  })
})

it('las 40 cartas tienen un dibujo distinto y sin huecos', () => {
  const all = DECK.map((c) => { const { rank, suit } = parseCard(c); return naipe(rank, suit) })
  expect(new Set(all).size).toBe(40)
  for (const d of all) expect(d).not.toMatch(/undefined|NaN/)
})
