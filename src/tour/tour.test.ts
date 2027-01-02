import { describe, expect, it } from 'vitest'
import { recordGame } from '../achievements/dossier'
import { CLANS, clanOf } from '../clans/clans'
import { EXPRESSION_GOALS } from '../content/expressions'
import { createRandom } from '../engine'
import { LEAGUES } from '../ranking/leagues'
import { challenge } from '../ranking/ranking'
import { canPlay, doneStops, nextStop, pendingBefore, recordTour, ROUTE, seatTour, STOPS, TABLES, type TourState } from './tour'

const upTo = (n: number): TourState => Object.fromEntries(ROUTE.slice(0, n).map((id) => [id, TABLES.length]))

describe('el camino', () => {
  it('pasa una vez por cada pueblo y nunca se vuelve más fácil', () => {
    expect([...ROUTE].sort()).toEqual(CLANS.map((c) => c.id).sort())
    const hard = STOPS.map((s) => challenge(s.skills))
    expect(hard).toEqual([...hard].sort((a, b) => a - b))
  })

  it('no repite escenario y cada pueblo enseña un dicho al completarlo', () => {
    const places = STOPS.flatMap((s) => TABLES.map((t) => s.places[t]))
    expect(new Set(places).size).toBe(places.length)
    for (const id of ROUTE) expect(Object.values(EXPRESSION_GOALS)).toContainEqual({ kind: 'village', id })
  })
})

describe('el avance', () => {
  it('abre la mesa de los mayores y después el pueblo siguiente', () => {
    const [first, second, third] = ROUTE
    expect(canPlay({}, { village: first, table: 'familia' })).toBe(true)
    expect(canPlay({}, { village: first, table: 'mayores' })).toBe(false)
    const half = recordTour({}, { village: first, table: 'familia' }, true)
    expect(canPlay(half, { village: first, table: 'mayores' })).toBe(true)
    expect(pendingBefore(half, second)).toBe(first)
    const done = recordTour(half, { village: first, table: 'mayores' }, true)
    expect([nextStop(done), pendingBefore(done, second), pendingBefore(done, third)]).toEqual([second, null, second])
  })

  it('perder o volver a un pueblo no quita nada', () => {
    const tour = upTo(3)
    expect(recordTour(tour, { village: ROUTE[3], table: 'familia' }, false)).toEqual(tour)
    expect(recordTour(tour, { village: ROUTE[0], table: 'familia' }, true)).toEqual(tour)
    expect(canPlay(tour, { village: ROUTE[0], table: 'mayores' })).toBe(true)
  })

  it('se acaba con los diez', () => {
    expect(nextStop(upTo(10))).toBeNull()
    expect(doneStops(upTo(10))).toEqual(ROUTE)
  })
})

describe('quién se sienta', () => {
  it('los rivales son del pueblo, el compañero es de otro y nadie se repite', () => {
    for (const { id } of LEAGUES) for (const village of ROUTE) for (const table of TABLES) for (let seed = 0; seed < 5; seed++) {
      const [right, mate, left] = seatTour({ village, table }, id, createRandom(seed))
      expect(new Set([right, mate, left]).size).toBe(3)
      expect([right, left].map((who) => clanOf(who)!.id)).toEqual([village, village])
      expect(clanOf(mate)!.id).not.toBe(village)
    }
  })

  it('en la mesa de la familia salen antes los que no conoces', () => {
    const dossier = recordGame({}, ['amparo', 'ines'], false, false)
    for (let seed = 0; seed < 10; seed++) {
      const [right, , left] = seatTour({ village: 'olivar', table: 'familia' }, 'bronce', createRandom(seed), { dossier })
      expect([right, left].sort()).toEqual(['julian', 'tome'])
    }
  })

  it('tu pareja te acompaña, salvo que juegue en contra', () => {
    const seat = (village: 'olivar' | 'huerta') => seatTour({ village, table: 'mayores' }, 'bronce', createRandom(1), { partner: 'vitoria' })
    expect(seat('huerta')[1]).toBe('vitoria')
    expect(seat('olivar')[1]).not.toBe('vitoria')
  })
})
