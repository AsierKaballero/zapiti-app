import { strength, type CardId } from './cards'

/** Señas oficiales. Cada una anuncia una clase de cartas; `nada`, que no hay ninguna. */
export type SenaId = 'cuatro' | 'copas' | 'oros' | 'pichi' | 'tres' | 'dos' | 'as' | 'nada'

/** Gesto físico, independiente de la carta que anuncia. */
export type GestureId = 'cejas' | 'guino' | 'lengua' | 'beso' | 'pulgar' | 'indice' | 'menique' | 'ojos'
export const GESTURES: Record<GestureId, string> = {
  cejas: 'Levantar las cejas', guino: 'Guiñar un ojo', lengua: 'Sacar la lengua', beso: 'Tirar un beso',
  pulgar: 'Enseñar el pulgar', indice: 'Enseñar el índice', menique: 'Enseñar el meñique', ojos: 'Cerrar los ojos',
}

/** Juego de señas: qué gesto corresponde a cada clase de carta. */
export type SenaSet = Record<SenaId, GestureId>
export const DEFAULT_SENA_SET: SenaSet = { cuatro: 'cejas', copas: 'guino', oros: 'lengua', pichi: 'beso', tres: 'pulgar', dos: 'indice', as: 'menique', nada: 'ojos' }

export interface Sena {
  id: SenaId
  /** Fuerza de las cartas que anuncia, o `null` para «nada». */
  strength: number | null
  card: string
  gestureId: GestureId
  gesture: string
}

const MEANINGS: readonly Pick<Sena, 'id' | 'strength' | 'card'>[] = [
  { id: 'cuatro', strength: 14, card: '4 de bastos' },
  { id: 'copas', strength: 13, card: '7 de copas' },
  { id: 'oros', strength: 12, card: '7 de oros' },
  { id: 'pichi', strength: 11, card: 'As de espadas' },
  { id: 'tres', strength: 10, card: 'Un tres' },
  { id: 'dos', strength: 9, card: 'Un dos' },
  { id: 'as', strength: 8, card: 'Otro as' },
  { id: 'nada', strength: null, card: 'Nada bueno' },
]

/** Un gesto repetido haría ambigua la seña, así que se rechaza el juego entero. */
export function buildSenas(set: SenaSet): readonly Sena[] {
  if (new Set(Object.values(set)).size !== MEANINGS.length) throw new Error('Hay gestos repetidos en el juego de señas')
  return MEANINGS.map((m) => ({ ...m, gestureId: set[m.id], gesture: GESTURES[set[m.id]] }))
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
