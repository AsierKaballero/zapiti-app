import { describe, expect, it } from 'vitest'
import { applyAction, DECK, senaById, strength, viewFor, type CardId, type GameState } from '../engine'
import type { LogEvent } from '../history/log'
import { LocalTable, type TableStyles } from '../table'
import { GUIDE, GUIDE_RULES, GUIDE_SKILLS, GUIDE_STYLES, guideLog, guideState, isGuideDone, NO_GUIDE, passHand, type GuideHand, type Target } from './hands'

const styles = GUIDE_STYLES.map((play) => ({ play, shows: 'farol' })) as unknown as TableStyles
const sit = (hand: GuideHand, seed: number) => {
  const log = guideLog(hand, GUIDE.indexOf(hand), [0, 0])
  return new LocalTable({ skills: GUIDE_SKILLS, styles, seed, rules: GUIDE_RULES, resume: guideState(log), log: [log] })
}

/** Hace lo que pide el guía, como lo haría una persona: con calma. */
function follow(hand: GuideHand, seed: number): LocalTable {
  const t = sit(hand, seed)
  for (let i = 0; i < 3000 && !t.getSnapshot().view.phase.startsWith('fin'); i++) {
    t.tick(60)
    if (i % 15) continue
    const snap = t.getSnapshot()
    const at: Target | undefined = hand.coach({ snap, events: t.log()[0].events }).at[0]
    if (!at) continue
    if ('card' in at) t.send({ type: 'play', card: at.card })
    else if ('seat' in at) t.send({ type: 'look', at: at.seat })
    else if ('sena' in at) { if (!snap.mySena) { t.send({ type: 'sena', sena: at.sena }); t.send({ type: 'sena-end' }) } }
    else t.send(at.control === 'quiero' ? { type: 'answer', answer: 'quiero' } : { type: 'bet' })
  }
  return t
}

/** Todas las formas en que puede seguir la mano si tú haces caso y los demás echan lo que quieran. */
function lines(hand: GuideHand, state: GameState, events: LogEvent[]): GameState[] {
  if (state.phase.startsWith('fin')) return [state]
  const view = viewFor(state, 0)
  const play = (seat: number, card: CardId) => lines(hand, applyAction(state, { type: 'play', seat, card }), [...events, { type: 'play', seat, card }])
  if (state.hand.turn !== 0) return state.hand.cards[state.hand.turn].flatMap((c) => play(state.hand.turn, c))
  const at = hand.coach({ snap: { view, gaze: 2, seen: [] }, events }).at[0]
  return play(0, at && 'card' in at ? at.card : view.cards[0])
}

describe.each(GUIDE.map((hand) => [hand.id, hand] as const))('mano guiada: %s', (_, hand) => {
  const start = guideState(guideLog(hand, 0, [0, 0]))

  it('está bien repartida y empieza cuando te toca decidir', () => {
    const cards = hand.cards.flat()
    expect(hand.cards.map((c) => c.length)).toEqual([3, 3, 3, 3])
    expect(new Set(cards).size).toBe(12)
    expect(cards.every((c) => DECK.includes(c))).toBe(true)
    const { legal } = viewFor(start, 0)
    expect(legal.play || legal.answer).toBe(true)
  })

  it('haciendo caso se gana, echen lo que echen los demás', () => {
    // Con las señas ya hechas y la apuesta ya querida: lo que queda es echar cartas.
    const known: LogEvent[] = [{ type: 'sena', seat: 2, sena: 'cuatro', seenBy: [0] }, { type: 'sena', seat: 0, sena: 'cuatro', seenBy: [2] }]
    let state = start
    if (hand.id === 'truco') state = applyAction(applyAction(state, { type: 'bet', seat: 0 }), { type: 'answer', seat: 1, answer: 'quiero' })
    if (hand.id === 'querer') state = applyAction(state, { type: 'answer', seat: 0, answer: 'quiero' })
    const ends = lines(hand, state, [...hand.events, ...known])
    expect(ends.length).toBeGreaterThan(1)
    expect(ends.every((s) => s.hand.result!.winner === 0)).toBe(true)
  })

  it('en la mesa se aprende y se gana a la primera, y no pasa nada que no se haya explicado', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const t = follow(hand, seed), { view } = t.getSnapshot(), { events } = t.log()[0]
      expect(view.result?.winner, `semilla ${seed}`).toBe(0)
      expect(hand.learnt(events), `semilla ${seed}`).toBe(true)
      const fresh = events.slice(hand.events.length)
      expect(fresh.filter((e) => e.type === 'say' || ((e.type === 'bet' || (e.type === 'answer' && e.answer === 'subir')) && e.seat !== 0))).toEqual([])
    }
  })
})

it('cada mano conserva los botones de las anteriores', () => {
  GUIDE.slice(1).forEach((hand, i) => expect(hand.controls).toEqual(expect.arrayContaining([...GUIDE[i].controls])))
})

it('tu compañera casi siempre gana la ronda que le dejas con el 4 de bastos', () => {
  const hand = GUIDE.find((h) => h.id === 'leer')!
  let won = 0
  for (let seed = 1; seed <= 40; seed++) if (strength(follow(hand, seed).save().hand.rounds[0].plays.find((p) => p.seat === 2)!.card) === senaById('cuatro').strength) won++
  expect(won).toBeGreaterThanOrEqual(36)
})

it('los rivales casi siempre quieren tu truco', () => {
  const hand = GUIDE.find((h) => h.id === 'truco')!
  const points = Array.from({ length: 40 }, (_, seed) => follow(hand, seed + 1).getSnapshot().view.result!.points)
  expect(points.filter((p) => p === 3).length).toBeGreaterThan(25)
})

it('el avance solo cuenta la mano que toca', () => {
  let s = passHand(NO_GUIDE, 0, [1, 0])
  expect(s).toEqual({ next: 1, scores: [1, 0] })
  expect(passHand(s, 0, [9, 9])).toBe(s)
  for (let i = 1; i < GUIDE.length; i++) s = passHand(s, i, [i + 1, 0])
  expect(isGuideDone(s)).toBe(true)
})
