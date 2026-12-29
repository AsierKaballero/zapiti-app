import { strength, type CardId } from './cards'

/** Señas oficiales. Cada una anuncia una clase de cartas; `nada`, que no hay ninguna. */
export type SenaId = 'cuatro' | 'copas' | 'oros' | 'pichi' | 'tres' | 'dos' | 'as' | 'nada'

export interface Sena {
  id: SenaId
  /** Fuerza de las cartas que anuncia, o `null` para «nada». */
  strength: number | null
  card: string
  gesture: string
}

export const SENAS: readonly Sena[] = [
  { id: 'cuatro', strength: 14, card: '4 de bastos', gesture: 'Levantar las cejas' },
  { id: 'copas', strength: 13, card: '7 de copas', gesture: 'Guiñar un ojo' },
  { id: 'oros', strength: 12, card: '7 de oros', gesture: 'Sacar la lengua' },
  { id: 'pichi', strength: 11, card: 'As de espadas', gesture: 'Tirar un beso' },
  { id: 'tres', strength: 10, card: 'Un tres', gesture: 'Enseñar el pulgar' },
  { id: 'dos', strength: 9, card: 'Un dos', gesture: 'Enseñar el índice' },
  { id: 'as', strength: 8, card: 'Otro as', gesture: 'Enseñar el meñique' },
  { id: 'nada', strength: null, card: 'Nada bueno', gesture: 'Cerrar los ojos' },
]

export const senaById = (id: SenaId): Sena => SENAS.find((s) => s.id === id)!

/** Señas sinceras para una mano, de la más fuerte a la más floja. */
export function honestSenas(cards: readonly CardId[]): SenaId[] {
  const owned = new Set(cards.map(strength))
  const senas = SENAS.filter((s) => s.strength !== null && owned.has(s.strength)).map((s) => s.id)
  return senas.length ? senas : ['nada']
}

export const isHonest = (sena: SenaId, cards: readonly CardId[]): boolean => honestSenas(cards).includes(sena)
