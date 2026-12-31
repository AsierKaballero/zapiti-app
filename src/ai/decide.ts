import { BETS, stakeAt, strength, teamOf, type Answer, type CardId, type Random, type SeatAction } from '../engine'
import { estimate, winChance, type Knowledge } from './estimate'
import type { Skill } from './skill'

/** Consignas en voz alta: las oye toda la mesa. */
export type Phrase = 'ven-a-mi' | 'voy-a-ti' | 'mata'

/** Lo que suele valer una mano y con qué frecuencia. */
const HAND_POINTS = [[1, 0.55], [3, 0.3], [6, 0.12], [9, 0.03]] as const

/** Probabilidad de acabar ganando la chica según el marcador. */
const chicaChance = buildChicaTable()
function buildChicaTable(target = 30): (mine: number, theirs: number) => number {
  const table = Array.from({ length: target }, () => new Float64Array(target))
  const at = (a: number, b: number) => (a >= target ? 1 : b >= target ? 0 : table[a][b])
  for (let sum = 2 * target - 2; sum >= 0; sum--)
    for (let a = Math.max(0, sum - target + 1); a <= Math.min(target - 1, sum); a++)
      table[a][sum - a] = HAND_POINTS.reduce((acc, [v, p]) => acc + (p / 2) * (at(a + v, sum - a) + at(a, sum - a + v)), 0)
  return at
}

/** Probabilidad de ganar una partida rápida con esta ventaja y los repartos que falten. */
const quickMemo = new Map<string, number>()
function quickChance(lead: number, left: number): number {
  if (left <= 0) return lead > 0 ? 1 : lead < 0 ? 0 : 0.5
  const key = `${lead}|${left}`
  const known = quickMemo.get(key)
  if (known !== undefined) return known
  const chance = HAND_POINTS.reduce((acc, [v, p]) => acc + (p / 2) * (quickChance(lead + v, left - 1) + quickChance(lead - v, left - 1)), 0)
  quickMemo.set(key, chance)
  return chance
}

/** Probabilidad de ganar con ese marcador al acabar la mano en curso. */
function scoreChance({ rules, handNumber }: Knowledge['view'], mine: number, theirs: number): number {
  if (!rules.handLimit || Math.max(mine, theirs) >= rules.chicaTarget) return chicaChance(mine, theirs)
  return quickChance(mine - theirs, rules.handLimit - handNumber)
}

/** Valor esperado, para mi pareja, de jugar la mano por `stake` chinos. */
export function valueOf(k: Knowledge, p: number, stake: number): number {
  const me = teamOf(k.view.seat)
  const [a, b] = [k.view.scores[me], k.view.scores[1 - me]]
  return p * scoreChance(k.view, a + stake, b) + (1 - p) * scoreChance(k.view, a, b + stake)
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const jitter = (skill: Skill, random: Random) => (random() - 0.5) * 2 * skill.noise

/** Quien apuesta suele llevar algo: se descuenta al aceptar una subida. */
export const RAISED_RANGE = 0.05
const foldChance = (level: number) => Math.min(0.65, 0.3 + 0.07 * (level - 1))

export function decideAnswer(k: Knowledge, skill: Skill, random: Random): Answer {
  const pending = k.view.pending!
  const honest = clamp(winChance(k, skill.simulations, random) + jitter(skill, random))
  const p = clamp(honest - RAISED_RANGE + skill.nerve)
  const fold = valueOf(k, 0, stakeAt(k.view, pending.level - 1))
  const accept = valueOf(k, p, BETS[pending.level])
  if (k.view.legal.raise) {
    const next = pending.level + 1
    const f = foldChance(next)
    const raise = f * valueOf(k, 1, BETS[pending.level]) + (1 - f) * valueOf(k, clamp(p - 0.06 * pending.level), BETS[next])
    if (raise > Math.max(accept, fold) && honest > skill.betAt - 0.05 && random() < skill.raise) return 'subir'
    // Resubir de farol: solo la primera vez y con alguna salida si les quieren.
    if (pending.level === 1 && honest > BLUFF_RANGE[0] && honest < BLUFF_RANGE[1] && random() < skill.bluff * 0.5) return 'subir'
  }
  return accept >= fold ? 'quiero' : 'no-quiero'
}

/** Manos con las que un farol compensa: flojas, pero con alguna salida si les quieren. */
const BLUFF_RANGE = [0.36, 0.52] as const

/** Si cantar rinde más que jugar la mano por lo que ya vale. */
export function betPays(k: Knowledge, p: number): boolean {
  const next = k.view.bet + 1
  const f = foldChance(next)
  const bet = f * valueOf(k, 1, k.view.stake) + (1 - f) * valueOf(k, clamp(p - RAISED_RANGE), BETS[next])
  return bet > valueOf(k, p, k.view.stake) + 0.004
}

export function decideBet(k: Knowledge, skill: Skill, random: Random): boolean {
  if (!k.view.legal.bet) return false
  const p = clamp(winChance(k, skill.simulations, random) + jitter(skill, random))
  const next = k.view.bet + 1
  // Último reparto y ni ganando la mano llega: solo queda apostar.
  if (valueOf(k, 1, k.view.stake) === 0 && valueOf(k, 1, BETS[next]) > 0) return true
  if (p > skill.betAt && betPays(k, p)) return random() < skill.aggression
  return next <= 2 && p > BLUFF_RANGE[0] && p < BLUFF_RANGE[1] && random() < skill.bluff / next
}

export function decideCard(k: Knowledge, skill: Skill, random: Random, phrase: Phrase | null = null): CardId {
  const cards = [...k.view.cards].sort((a, b) => strength(a) - strength(b))
  if (phrase === 'ven-a-mi') return cards[0]
  if (phrase === 'mata') return cards[cards.length - 1]
  const chances = [...estimate(k, skill.simulations, random)].map(([card, p]) => ({ card, p: p + jitter(skill, random) }))
  const best = Math.max(...chances.map((c) => c.p))
  // Entre opciones casi iguales, guarda la carta buena.
  return chances.filter((c) => c.p >= best - 0.015).sort((a, b) => strength(a.card) - strength(b.card))[0].card
}

/** Al ver: solo compensa irse a casa con una mano pésima. */
export function decideAlVer(k: Knowledge, skill: Skill, random: Random): boolean {
  const p = clamp(winChance(k, skill.simulations, random) + jitter(skill, random))
  return valueOf(k, p, k.view.stake) >= valueOf(k, 0, k.view.rules.alVerFold)
}

/** Decisión completa cuando el juego espera a este asiento. */
export function decide(k: Knowledge, skill: Skill, random: Random, phrase: Phrase | null = null): SeatAction {
  const { seat, legal } = k.view
  if (legal.alVer) return { type: 'al-ver', seat, play: decideAlVer(k, skill, random) }
  if (legal.answer) return { type: 'answer', seat, answer: decideAnswer(k, skill, random) }
  if (decideBet(k, skill, random)) return { type: 'bet', seat }
  return { type: 'play', seat, card: decideCard(k, skill, random, phrase) }
}
