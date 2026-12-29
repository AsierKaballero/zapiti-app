import { arrayar, cardName, cardWithArticle, DECK, SENAS, shuffle, strength, type CardId, type Random } from '../engine'
import type { CardStep, ChoiceStep, Lesson, OrderStep, Step } from './types'

const capital = (s: string) => s[0].toUpperCase() + s.slice(1)

/** ¿Qué carta gana? Uno de cada cuatro es un empate. */
export function winnerStep(random: Random): CardStep {
  const deck = shuffle(DECK, random)
  const wantTie = random() < 0.25
  for (;;) {
    const options = deck.splice(0, 3)
    if (options.length < 3) return winnerStep(random)
    const top = Math.max(...options.map(strength))
    const best = options.filter((c) => strength(c) === top)
    if (top < 4 || wantTie !== best.length > 1) continue
    const why = wantTie ? `${capital(cardWithArticle(best[0]))} y ${cardWithArticle(best[1])} tienen la misma fuerza: empatan.` : `${capital(cardWithArticle(best[0]))} está por encima de las otras dos.`
    return { kind: 'card', question: '¿Qué carta gana la ronda?', options, answer: wantTie ? null : best[0], tie: true, why }
  }
}

export function orderStep(random: Random): OrderStep {
  const seen = new Set<number>()
  const cards: CardId[] = []
  for (const c of shuffle(DECK, random)) {
    if (cards.length === 4) break
    if (!seen.has(strength(c))) { seen.add(strength(c)); cards.push(c) }
  }
  const sorted = [...cards].sort((a, b) => strength(b) - strength(a))
  return { kind: 'order', question: 'Toca las cartas de la más fuerte a la más floja', cards, why: `El orden es ${sorted.map(cardName).join(', ')}.` }
}

export function senaStep(random: Random, flash: boolean): ChoiceStep {
  const options = shuffle(SENAS, random).slice(0, 4)
  const sena = options[Math.floor(random() * options.length)]
  return {
    kind: 'choice',
    question: flash ? 'Será un instante. ¿Qué te ha dicho?' : '¿Qué te dice tu compañera?',
    options: options.map((s) => s.card),
    answer: options.indexOf(sena),
    why: `${sena.gesture}: ${sena.card.toLowerCase()}.`,
    visual: { kind: 'sena', sena: sena.id, flash },
  }
}

export function coinsStep(random: Random): ChoiceStep {
  const points = 1 + Math.floor(random() * 14)
  const others = shuffle(Array.from({ length: 14 }, (_, i) => i + 1).filter((n) => n !== points), random).slice(0, 3)
  const options = [points, ...others].sort((a, b) => a - b)
  return { kind: 'choice', question: '¿Cuántos chinos marcan las monedas?', options: options.map(String), answer: options.indexOf(points), why: `Esa figura son ${arrayar(points).count}.`, visual: { kind: 'coins', points } }
}

export function buildSteps(lesson: Lesson, random: Random): Step[] {
  const make: Record<string, () => Step> = { winner: () => winnerStep(random), order: () => orderStep(random), sena: () => senaStep(random, false), 'sena-flash': () => senaStep(random, true), coins: () => coinsStep(random) }
  return lesson.items.flatMap((item) => ('generate' in item ? Array.from({ length: item.times }, make[item.generate]) : [item]))
}
