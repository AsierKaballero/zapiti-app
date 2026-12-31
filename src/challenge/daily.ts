import { estimate, judge, sameSkill, SKILLS, type SeenSena, type TableSkills } from '../ai'
import { createRandom, DECK, DEFAULT_RULES, honestSenas, shuffle, strength, viewFor, type CardId, type GameState, type Random, type RuleSet, type Seat } from '../engine'
import { replayHand, type HandLog, type LogEvent } from '../history/log'
import { isMistake, judgeHand } from '../history/review'
import { winningCards } from './solver'

/** `abre`: sales tú. `responde`: te han cantado truco. `cierra`: juegas detrás de tu compañero. */
export type ChallengeKind = 'abre' | 'responde' | 'cierra'
export const CHALLENGE_KINDS: readonly ChallengeKind[] = ['abre', 'responde', 'cierra']

export interface Challenge {
  kind: ChallengeKind
  /** Mano preparada, con lo que ya ha pasado antes de tu decisión. */
  log: HandLog
  /** Lo correcto en `responde`: con «no-quiero», el reto es retirarse a tiempo. */
  solution: 'ganar' | 'retirarse'
}

export const CHALLENGE_SKILLS: TableSkills = sameSkill('maestro')
export const CHALLENGE_RULES: RuleSet = { ...DEFAULT_RULES, chicasToWin: 1 }
/** Estrellas por mano: dos por conseguirlo y una por no cometer fallos. */
export const MAX_STARS = 3

const ME: Seat = 0
/** Quién es mano, para que te toque decidir en el sitio que pide cada reto. */
const MANO: Record<ChallengeKind, Seat> = { abre: 0, responde: 3, cierra: 2 }

/** Día en el calendario de quien juega, como `2026-12-31`. */
export const dayOf = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const seedOf = (text: string): number => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0

export const stateOf = ({ log }: Challenge): GameState => replayHand(CHALLENGE_RULES, log).at(-1)!.after

const sena = (cards: readonly CardId[][], seat: Seat): LogEvent => ({ type: 'sena', seat, sena: honestSenas(cards[seat])[0], seenBy: [ME] })
/** La carta más baja que gana o, si no llega, la peor. */
function sensible(hand: readonly CardId[], top: number): CardId {
  const sorted = [...hand].sort((a, b) => strength(a) - strength(b))
  return sorted.find((c) => strength(c) > top) ?? sorted[0]
}

/** Prepara una mano al azar. Las señas que ves bastan para encontrar la solución. */
function draft(kind: ChallengeKind, handNumber: number, random: Random): Challenge {
  const deck = shuffle(DECK, random)
  const cards = [0, 1, 2, 3].map((i) => deck.slice(i * 3, i * 3 + 3))
  const events: LogEvent[] = [sena(cards, 2)]
  if (kind !== 'cierra') events.push(sena(cards, 3))
  if (kind === 'responde') events.push({ type: 'bet', seat: 3 })
  if (kind === 'cierra') {
    const first = [...cards[2]].sort((a, b) => strength(b) - strength(a))[0]
    events.push({ type: 'play', seat: 2, card: first }, { type: 'play', seat: 3, card: sensible(cards[3], strength(first)) })
  }
  return { kind, solution: 'ganar', log: { scores: [0, 0], chicas: [0, 0], handNumber, mano: MANO[kind], cards, events } }
}

/** Diferencia mínima entre la respuesta buena y la mala para que el reto sea justo. */
const CLEAR = 0.12

/** La devuelve si tiene solución, si no vale cualquier cosa y si se puede razonar con lo que ves. */
function check(challenge: Challenge, random: Random): Challenge | null {
  const state = stateOf(challenge)
  const view = viewFor(state, ME)
  const senas: SeenSena[] = challenge.log.events.flatMap((e) => (e.type === 'sena' ? [{ from: e.seat, sena: e.sena }] : []))
  const k = { view, senas, rivalTrust: SKILLS.maestro.rivalTrust, betRead: SKILLS.maestro.betRead }
  if (challenge.kind === 'responde') {
    const able = winningCards(state).length === 0
    const verdict = judge(view, senas, { type: 'answer', seat: ME, answer: 'quiero' })
    const margin = verdict.chance - verdict.needed!
    if (Math.abs(margin) < CLEAR || margin > 0 !== able) return null
    // Con una mano pésima no hay nada que pensar.
    return margin > 0 ? challenge : view.cards.some((c) => strength(c) >= 7) ? { ...challenge, solution: 'retirarse' } : null
  }
  const good = winningCards(state)
  if (!good.length || new Set(view.cards.map(strength)).size < 3 || good.length === 3) return null
  const chances = [...estimate(k, 200, random)].sort((a, b) => b[1] - a[1])
  return good.includes(chances[0][0]) && chances[0][1] - chances[2][1] > CLEAR && chances[0][1] > 0.45 ? challenge : null
}

const cache = new Map<string, readonly Challenge[]>()
/** Las tres manos del día: las mismas para todo el mundo. */
export function challengesFor(day: string): readonly Challenge[] {
  const known = cache.get(day)
  if (known) return known
  const random = createRandom(seedOf(day))
  const made = CHALLENGE_KINDS.map((kind, i) => {
    // Unos días hay que querer y otros retirarse: si no, bastaría con querer siempre.
    const solution = kind === 'responde' && random() < 0.5 ? 'retirarse' : 'ganar'
    for (;;) { const ok = check(draft(kind, i + 1, random), random); if (ok?.solution === solution) return ok }
  })
  cache.set(day, made)
  return made
}

/** Estrellas de una mano terminada. */
export function starsFor({ solution }: Challenge, log: HandLog): number {
  const steps = replayHand(CHALLENGE_RULES, log)
  const { result } = steps.at(-1)!.after.hand
  if (!result) return 0
  const done = result.winner === 0 || (solution === 'retirarse' && result.reason === 'no-quiero' && result.points === 1)
  return done ? 2 + (judgeHand(steps, ME).some(isMistake) ? 0 : 1) : 0
}
