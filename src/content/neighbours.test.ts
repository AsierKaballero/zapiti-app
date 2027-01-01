import { describe, expect, it } from 'vitest'
import { createRandom } from '../engine'
import { LEAGUES } from '../ranking/leagues'
import { castFor, castOf, CHARACTERS } from './characters'
import { isUnlocked, joinedIn, JOINS, newcomers, RIVALS, seatCast } from './neighbours'
import { FAMILY_ORDER, STYLES } from './styles'

const hard = (id: keyof typeof STYLES) => FAMILY_ORDER.indexOf(STYLES[id].family)
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

describe('personajes por ligas', () => {
  it('en cada liga solo hay rivales ya desbloqueados, y los nuevos salen en la suya', () => {
    for (const { id } of LEAGUES) {
      expect(RIVALS[id].every((who) => isUnlocked(who, id)), id).toBe(true)
      joinedIn(id).forEach((who) => expect(RIVALS[id], id).toContain(who))
    }
    expect(LEAGUES.flatMap(({ id }) => joinedIn(id)).toSorted()).toEqual(CHARACTERS.map((c) => c.id).toSorted())
  })

  it('al subir, las familias son cada vez más difíciles', () => {
    const levels = LEAGUES.map(({ id }) => mean(RIVALS[id].map(hard)))
    levels.slice(1).forEach((x, i) => expect(x).toBeGreaterThanOrEqual(levels[i]))
    expect(RIVALS.bronce.every((id) => hard(id) <= 1)).toBe(true)
    expect(RIVALS.jalama.every((id) => hard(id) >= 3)).toBe(true)
  })

  it('sienta a tres distintos, con rivales de la liga y sin nadie por desbloquear', () => {
    for (const { id } of LEAGUES) for (let seed = 0; seed < 60; seed++) {
      const [right, partner, left] = seatCast(id, id, createRandom(seed))
      expect(new Set([right, partner, left]).size).toBe(3)
      expect([right, left].every((who) => RIVALS[id].includes(who))).toBe(true)
      expect(isUnlocked(partner, id)).toBe(true)
      expect(seatCast(null, id, createRandom(seed)).every((who) => isUnlocked(who, id))).toBe(true)
    }
  })

  it('guarda un sitio a quien falta por conocer y respeta al invitado', () => {
    for (let seed = 0; seed < 40; seed++) {
      expect(seatCast('bronce', 'oro', createRandom(seed), { isNew: (id) => id === 'julian' })[0]).toBe('julian')
      const cast = seatCast('oro', 'oro', createRandom(seed), { guest: 'vitoria', isNew: () => true })
      expect(cast[0]).toBe('vitoria'); expect(new Set(cast).size).toBe(3)
      expect(seatCast('bronce', 'bronce', createRandom(seed), { guest: 'tome' })).not.toContain('tome')
    }
  })

  it('sienta de pareja a quien se elige, sin repetirlo como rival', () => {
    for (const { id } of LEAGUES) for (let seed = 0; seed < 40; seed++) for (const partner of RIVALS[id]) {
      const cast = seatCast(id, id, createRandom(seed), { partner, isNew: () => true })
      expect(cast[1]).toBe(partner); expect(new Set(cast).size).toBe(3)
    }
    const cast = seatCast('oro', 'oro', createRandom(1), { guest: 'nico', partner: 'nico' })
    expect(cast[0]).toBe('nico'); expect(cast[1]).not.toBe('nico')
    expect(seatCast('bronce', 'bronce', createRandom(1), { partner: 'eusebio' })).not.toContain('eusebio')
  })

  it('al bajar de liga no se pierde a nadie', () => {
    expect(newcomers('bronce', 'plata')).toEqual(['nico', 'zacarias', 'ines', 'tome', 'marina', 'mateo', 'aurelia', 'celso'].toSorted((a, b) => CHARACTERS.findIndex((c) => c.id === a) - CHARACTERS.findIndex((c) => c.id === b)))
    expect(newcomers('oro', 'bronce')).toEqual([])
    expect(JOINS.eusebio).toBe('olivo')
  })

  it('una partida guardada conserva a los suyos, también si es de una versión anterior', () => {
    expect(castOf({ seed: 4, cast: ['nico', 'ovidio', 'candela'] }).map((c) => c.id)).toEqual(['nico', 'ovidio', 'candela'])
    expect(castOf({ seed: 4 })).toEqual(castFor(4))
    expect(castOf({ seed: 4, cast: ['nico', 'otro' as never, 'candela'] })).toEqual(castFor(4))
  })
})
