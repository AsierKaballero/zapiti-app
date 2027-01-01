import { describe, expect, it } from 'vitest'
import { DECK, parseCard } from '../engine'
import { LEAGUES } from '../ranking/leagues'
import { naipe } from '../ui/naipes'
import { completeWins, PLACE_IDS, placeFor, placeOf, resolvePlace, VARIANTS, variantsOf } from './places'

describe('escenarios', () => {
  it('cada ascenso de liga estrena escenario', () => {
    const seen = LEAGUES.map((l) => placeFor(l.id))
    expect(new Set(seen).size).toBe(LEAGUES.length)
    expect(new Set(LEAGUES.map((l) => placeOf(placeFor(l.id))))).toEqual(new Set(PLACE_IDS))
  })
  it('manda el elegido y uno desconocido deja el de la liga', () => {
    expect(resolvePlace('ermita', 'bronce')).toBe('ermita')
    expect(VARIANTS.map((v) => resolvePlace(v, 'bronce'))).toEqual(VARIANTS)
    expect(resolvePlace(undefined, 'bronce')).toBe('bar')
    expect(resolvePlace('luna', 'olivo')).toBe('olivar-vareo')
  })
  it('cada sitio tiene tres variantes y todas saben de dónde son', () => {
    expect(new Set(VARIANTS).size).toBe(PLACE_IDS.length * 3)
    for (const id of PLACE_IDS) { expect(variantsOf(id)[0]).toBe(id); for (const v of variantsOf(id)) expect(placeOf(v)).toBe(id) }
  })
  it('lo jugado al atardecer no se pierde', () => {
    expect(resolvePlace('campo-tarde', 'bronce')).toBe('campo-siega')
    expect(completeWins({ olivar: 3, 'olivar-tarde': 2, 'olivar-vareo': 1, luna: 9 })).toEqual({ olivar: 3, 'olivar-vareo': 3 })
  })
})

it('las 40 cartas tienen un dibujo distinto y sin huecos', () => {
  const all = DECK.map((c) => { const { rank, suit } = parseCard(c); return naipe(rank, suit) })
  expect(new Set(all).size).toBe(40)
  for (const d of all) expect(d).not.toMatch(/undefined|NaN/)
})
