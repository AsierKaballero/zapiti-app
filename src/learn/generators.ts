import { arrayar, DECK, SENAS, shuffle, strength, type CardId, type Random } from '../engine'
import { cardName, cardWithArticle, type Messages } from '../i18n'
import type { CardStep, ChoiceStep, Lesson, OrderStep, Step } from './types'

const capital = (s: string) => s[0].toUpperCase() + s.slice(1)

/** ¿Qué carta gana? Uno de cada cuatro es un empate. */
export function winnerStep(t: Messages, random: Random): CardStep {
  const deck = shuffle(DECK, random)
  const wantTie = random() < 0.25
  for (;;) {
    const options = deck.splice(0, 3)
    if (options.length < 3) return winnerStep(t, random)
    const top = Math.max(...options.map(strength))
    const best = options.filter((c) => strength(c) === top)
    if (top < 4 || wantTie !== best.length > 1) continue
    const why = wantTie ? t.exercises.winnerTie(capital(cardWithArticle(t, best[0])), cardWithArticle(t, best[1])) : t.exercises.winnerWhy(capital(cardWithArticle(t, best[0])))
    return { kind: 'card', question: t.exercises.winner, options, answer: wantTie ? null : best[0], tie: true, why }
  }
}

export function orderStep(t: Messages, random: Random): OrderStep {
  const seen = new Set<number>()
  const cards: CardId[] = []
  for (const c of shuffle(DECK, random)) {
    if (cards.length === 4) break
    if (!seen.has(strength(c))) { seen.add(strength(c)); cards.push(c) }
  }
  const sorted = [...cards].sort((a, b) => strength(b) - strength(a))
  return { kind: 'order', question: t.exercises.order, cards, why: t.exercises.orderWhy(sorted.map((c) => cardName(t, c)).join(', ')) }
}

export function senaStep(t: Messages, random: Random, flash: boolean): ChoiceStep {
  const options = shuffle(SENAS, random).slice(0, 4)
  const sena = options[Math.floor(random() * options.length)]
  return {
    kind: 'choice',
    question: flash ? t.exercises.senaFlash : t.exercises.sena,
    options: options.map((s) => t.senas[s.id]),
    answer: options.indexOf(sena),
    why: `${t.gestures[sena.gestureId]}: ${t.senas[sena.id].toLowerCase()}.`,
    visual: { kind: 'sena', sena: sena.id, flash },
  }
}

export function coinsStep(t: Messages, random: Random): ChoiceStep {
  const points = 1 + Math.floor(random() * 14)
  const others = shuffle(Array.from({ length: 14 }, (_, i) => i + 1).filter((n) => n !== points), random).slice(0, 3)
  const options = [points, ...others].sort((a, b) => a - b)
  return { kind: 'choice', question: t.exercises.coins, options: options.map(String), answer: options.indexOf(points), why: t.exercises.coinsWhy(arrayar(points).count), visual: { kind: 'coins', points } }
}

export function buildSteps(t: Messages, lesson: Lesson, random: Random): Step[] {
  const make: Record<string, () => Step> = { winner: () => winnerStep(t, random), order: () => orderStep(t, random), sena: () => senaStep(t, random, false), 'sena-flash': () => senaStep(t, random, true), coins: () => coinsStep(t, random) }
  return lesson.items.flatMap((item) => ('generate' in item ? Array.from({ length: item.times }, make[item.generate]) : [item]))
}
