import { DECK, SENAS, strength, type GestureId, type PlayerView, type Random, type SenaId } from '../engine'

/** Lo seguro que está alguien de la seña que cree haber visto. */
export const SURENESS = ['seguro', 'creo', 'quiza'] as const
export type Sureness = (typeof SURENESS)[number]

/** Cómo lee alguien las señas ajenas. */
export interface Sight {
  /** De 0 a 1: con poco ojo hace falta ver la seña más rato para no confundirla. */
  eye: number
  /** Lo que exagera (positivo) o se calla (negativo) al decir lo seguro que está. */
  boast: number
}
export const PLAIN_SIGHT: Sight = { eye: 0.6, boast: 0 }

/** Cuánto conviene fiarse de quien la cuenta. Aparte queda que el rival la hiciera para engañar. */
export const RELIANCE: Record<Sureness, number> = { seguro: 0.95, creo: 0.8, quiza: 0.5 }

/** Gestos que se confunden entre sí: los de la cara por un lado y los de la mano por otro. */
const HAND: readonly GestureId[] = ['pulgar', 'indice', 'menique']
const isHand = (g: GestureId) => HAND.includes(g)

/** Probabilidad de leer bien una seña vista durante `ms`. Cuanto más nivel tiene quien la hace, menos dura. */
export function clarity(eye: number, ms: number): number {
  const needed = 50 + 1000 * (1 - eye) ** 1.3
  return ms / (ms + needed)
}

/** Por debajo no sabe ni qué ha visto, y se lo calla. */
const BLUR = 0.4
/** Cuánto varía de una vez a otra: un mal ángulo, una mano por medio. */
const LUCK = 0.3
export const sureOf = (felt: number): Sureness => (felt >= 0.78 ? 'seguro' : felt >= 0.58 ? 'creo' : 'quiza')

/** Señas que aún puede haber en manos ajenas, por las cartas que ese jugador conoce. */
export function possible(view: PlayerView): SenaId[] {
  const known = new Set([...view.cards, ...view.rounds.flatMap((r) => r.plays.map((p) => p.card))])
  const left = new Set(DECK.filter((c) => !known.has(c)).map(strength))
  return SENAS.filter((s) => s.strength === null || left.has(s.strength)).map((s) => s.id)
}

/**
 * Lo que cree haber visto: puede confundirse de seña, y lo seguro que dice estar depende también de su carácter. `null` si no lo tiene nada claro.
 * `odd`: la hizo sin que le mirara su compañero. Quien tiene buen ojo se da cuenta y no se fía.
 */
export function readSena(sena: SenaId, ms: number, odd: boolean, sight: Sight, options: readonly SenaId[], random: Random): { sena: SenaId; sure: Sureness } | null {
  // Si tiene él esa carta, sabe que le están engañando.
  if (!options.includes(sena)) return null
  const clear = Math.min(0.98, clarity(sight.eye, ms) + (random() - 0.5) * LUCK)
  if (clear < BLUR) return null
  const gesture = SENAS.find((s) => s.id === sena)!.gestureId
  const alike = SENAS.filter((s) => s.id !== sena && options.includes(s.id) && isHand(s.gestureId) === isHand(gesture))
  const right = random() < clear || !alike.length
  const wary = random() < sight.eye && odd
  return { sena: right ? sena : alike[Math.floor(random() * alike.length)].id, sure: wary ? 'quiza' : sureOf(clear + sight.boast) }
}
