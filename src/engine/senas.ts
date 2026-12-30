import { strength, type CardId } from './cards'

/** Señas oficiales. Cada una anuncia una clase de cartas; `nada`, que no hay ninguna. */
export type SenaId = 'cuatro' | 'copas' | 'oros' | 'pichi' | 'tres' | 'dos' | 'as' | 'nada'

/** Gesto físico, independiente de la carta que anuncia. */
export type GestureId = 'cejas' | 'guino' | 'lengua' | 'beso' | 'pulgar' | 'indice' | 'menique' | 'ojos'

/** Juego de señas: qué gesto corresponde a cada clase de carta. */
export type SenaSet = Record<SenaId, GestureId>
export const DEFAULT_SENA_SET: SenaSet = { cuatro: 'cejas', copas: 'guino', oros: 'lengua', pichi: 'beso', tres: 'pulgar', dos: 'indice', as: 'menique', nada: 'ojos' }

export interface Sena {
  id: SenaId
  /** Fuerza de las cartas que anuncia, o `null` para «nada». */
  strength: number | null
  gestureId: GestureId
}

const MEANINGS: readonly Pick<Sena, 'id' | 'strength'>[] = [
  { id: 'cuatro', strength: 14 },
  { id: 'copas', strength: 13 },
  { id: 'oros', strength: 12 },
  { id: 'pichi', strength: 11 },
  { id: 'tres', strength: 10 },
  { id: 'dos', strength: 9 },
  { id: 'as', strength: 8 },
  { id: 'nada', strength: null },
]

/** Un gesto repetido haría ambigua la seña, así que se rechaza el juego entero. */
export function buildSenas(set: SenaSet): readonly Sena[] {
  if (new Set(Object.values(set)).size !== MEANINGS.length) throw new Error('Hay gestos repetidos en el juego de señas')
  return MEANINGS.map((m) => ({ ...m, gestureId: set[m.id] }))
}

export const SENAS = buildSenas(DEFAULT_SENA_SET)

export const senaById = (id: SenaId): Sena => SENAS.find((s) => s.id === id)!

/** Señas sinceras para una mano, de la más fuerte a la más floja. */
export function honestSenas(cards: readonly CardId[]): SenaId[] {
  const owned = new Set(cards.map(strength))
  const senas = SENAS.filter((s) => s.strength !== null && owned.has(s.strength)).map((s) => s.id)
  return senas.length ? senas : ['nada']
}

export const isHonest = (sena: SenaId, cards: readonly CardId[]): boolean => honestSenas(cards).includes(sena)
