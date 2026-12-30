import { describe, expect, it } from 'vitest'
import { applyAction, createGame, createRandom, FORMATS, legalActions, viewFor, type CardId, type GameState } from '../engine'
import { decide, estimate, SKILLS, winChance, type Skill } from '.'

function playMatch(seed: number, skills: [Skill, Skill], stats?: { hands: number; bets: number }) {
  const random = createRandom(seed)
  let s: GameState = createGame({ seed, rules: { chicasToWin: 1 } })
  while (s.phase !== 'fin-partida') {
    if (s.phase === 'fin-mano') { s = applyAction(s, { type: 'deal' }); if (stats) stats.hands++; continue }
    const seat = [0, 1, 2, 3].find((x) => { const l = legalActions(s, x); return l.play || l.answer || l.alVer })!
    const skill = skills[seat % 2]
    const action = decide({ view: viewFor(s, seat), senas: [], rivalTrust: 0 }, { ...skill, simulations: Math.min(40, skill.simulations) }, random)
    if (stats && action.type === 'bet') stats.bets++
    s = applyAction(s, action)
  }
  return s.chicas[0] ? 0 : 1
}

const withHand = (cards: CardId[]) => {
  const g = createGame({ seed: 5 })
  const hands = g.hand.cards.map((h, i) => (i === 0 ? cards : h))
  return viewFor({ ...g, hand: { ...g.hand, cards: hands, mano: 0, turn: 0 } }, 0)
}

describe('estimación', () => {
  const random = createRandom(1)
  it('distingue una mano buena de una mala', () => {
    const good = winChance({ view: withHand(['4-bastos', '7-copas', '3-oros']), senas: [], rivalTrust: 0 }, 300, random)
    const bad = winChance({ view: withHand(['4-oros', '5-oros', '6-oros']), senas: [], rivalTrust: 0 }, 300, random)
    expect(good).toBeGreaterThan(0.95)
    expect(bad).toBeLessThan(0.45)
  })
  it('la seña del compañero sube la confianza y la del rival la baja', () => {
    const view = withHand(['3-oros', '12-oros', '6-oros'])
    const p = (from: number) => winChance({ view, senas: from < 0 ? [] : [{ from, sena: 'cuatro' }], rivalTrust: 0.9 }, 500, random)
    const base = p(-1)
    expect(p(2)).toBeGreaterThan(base + 0.08)
    expect(p(1)).toBeLessThan(base - 0.05)
  })
  it('valora cada carta distinta', () => {
    expect(estimate({ view: withHand(['3-oros', '3-copas', '6-oros']), senas: [], rivalTrust: 0 }, 10, random).size).toBe(2)
  })
})

describe('niveles', () => {
  it('el maestro gana con claridad al aprendiz', () => {
    const stats = { hands: 0, bets: 0 }
    let wins = 0
    const n = 60
    for (let i = 0; i < n; i++) wins += playMatch(i, i % 2 ? [SKILLS.maestro, SKILLS.aprendiz] : [SKILLS.aprendiz, SKILLS.maestro], stats) === (i % 2 ? 0 : 1) ? 1 : 0
    expect(stats.bets / stats.hands).toBeLessThan(0.9)
    expect(wins / n).toBeGreaterThan(0.55)
  }, 30_000)
})

describe('partida rápida', () => {
  it('perdiendo en el último reparto, el bot apuesta aunque lleve mala mano', () => {
    const view = withHand(['4-oros', '5-oros', '6-oros'])
    const last = { ...view, rules: { ...view.rules, ...FORMATS.rapida }, handNumber: 4, scores: [2, 4] as [number, number] }
    const k = (v: typeof view) => ({ view: v, senas: [], rivalTrust: 0 })
    expect(decide(k(last), SKILLS.experto, createRandom(1)).type).toBe('bet')
    expect(decide(k({ ...last, scores: [4, 2] }), { ...SKILLS.experto, bluff: 0 }, createRandom(1)).type).toBe('play')
  })
})
