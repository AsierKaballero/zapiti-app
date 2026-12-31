import { describe, expect, it } from 'vitest'
import { LocalTable } from '../table'
import { advise } from '../ai'
import { CHALLENGE_KINDS, CHALLENGE_RULES, CHALLENGE_SKILLS, challengesFor, seedOf, starsFor, stateOf } from './daily'
import { addStars, dailyPoints, isDone, liveStreak, NO_DAILY, openDay } from './progress'

const DAYS = Array.from({ length: 12 }, (_, i) => `2027-01-${String(i + 1).padStart(2, '0')}`)

describe('reto diario', () => {
  it('cada día trae tres manos distintas en las que decides tú, siempre las mismas', () => {
    const seen = new Set<string>()
    for (const day of DAYS) {
      const list = challengesFor(day)
      expect(list.map((c) => c.kind)).toEqual(CHALLENGE_KINDS)
      for (const c of list) {
        seen.add(JSON.stringify(c.log.cards))
        const s = stateOf(c)
        expect(c.kind === 'responde' ? s.phase === 'responder' : s.hand.turn === 0).toBe(true)
      }
    }
    expect(seen.size).toBe(DAYS.length * 3)
  })

  it('siguiendo lo que se ve, el reto sale la mayoría de las veces', () => {
    let done = 0
    const kinds = new Set<string>()
    for (const day of DAYS) for (const c of challengesFor(day)) {
      kinds.add(c.solution)
      const t = new LocalTable({ skills: CHALLENGE_SKILLS, seed: seedOf(day), rules: CHALLENGE_RULES, resume: stateOf(c), log: [c.log] })
      for (let i = 0; i < 2000 && !t.getSnapshot().view.phase.startsWith('fin'); i++) {
        t.tick(100)
        const { view, canAct, seen } = t.getSnapshot()
        const tip = canAct || view.legal.answer ? advise(view, seen) : null
        if (tip && 'card' in tip) t.send({ type: 'play', card: tip.card })
        else if (tip) t.send({ type: 'answer', answer: tip.answer === 'subir' ? 'quiero' : tip.answer })
      }
      if (starsFor(c, t.log()[0])) done++
    }
    expect(kinds).toEqual(new Set(['ganar', 'retirarse']))
    expect(done / (DAYS.length * 3)).toBeGreaterThan(0.6)
  })

  it('cuenta estrellas, racha y puntos, y la racha se corta al saltarse un día', () => {
    const play = (s: typeof NO_DAILY, day: string, stars: number[]) => stars.reduce(addStars, openDay(s, day))
    let s = play(NO_DAILY, '2026-12-31', [3, 2, 0])
    expect([isDone(s), s.streak, s.total, dailyPoints(s)]).toEqual([true, 1, 5, 5])
    s = play(s, '2027-01-01', [3, 3, 3])
    expect([s.streak, s.perfect, dailyPoints(s)]).toEqual([2, 1, 10])
    expect(addStars(s, 3)).toBe(s)
    expect(liveStreak(s, '2027-01-02')).toBe(2)
    expect(liveStreak(s, '2027-01-03')).toBe(0)
    s = play(s, '2027-01-03', [0, 0, 0])
    expect([s.streak, s.best, dailyPoints(s)]).toEqual([1, 2, 0])
  })
})
