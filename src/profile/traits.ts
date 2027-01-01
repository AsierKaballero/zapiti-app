import type { CharacterId } from '../content/characters'

/**
 * Rasgos que el jugador le cambia a su personaje. Cada tabla es una lista de opciones: añadir una es una fila y su nombre
 * en cada idioma. Los peinados, barbas y gafas salen del modelo de un vecino que ya los lleva.
 */
export const SKINS = { porcelana: '#f0cdb4', clara: '#e3a985', dorada: '#d3946c', tostada: '#bd7d55', morena: '#9a6044', oscura: '#74472f' } as const
export const COLORS = { negro: '#201a1c', castano: '#5a3c28', miel: '#94663c', rubio: '#c8a468', pelirrojo: '#b4561f', gris: '#8c8880', blanco: '#e4e0d8' } as const
export const HAIRS = {
  corto: 'tome', flequillo: 'mateo', punta: 'simon', rizado: 'nico', melena: 'candela', ondas: 'amparo', recto: 'blanca', largo: 'agueda',
  trenza: 'casilda', coleta: 'ines', mono: 'remedios', calvo: 'ovidio',
} as const satisfies Record<string, CharacterId>
/** `null`: sin ella, aunque su vecino la lleve. */
export const BEARDS = { ninguna: null, bigote: 'martin', fino: 'evaristo', barba: 'damian', larga: 'silvestre' } as const satisfies Record<string, CharacterId | null>
export const GLASSES = { ninguna: null, redondas: 'remedios', rojas: 'marina', finas: 'justa' } as const satisfies Record<string, CharacterId | null>

export const TRAITS = { skin: SKINS, hair: HAIRS, color: COLORS, beard: BEARDS, glasses: GLASSES }
export type TraitKind = keyof typeof TRAITS
export type TraitId<K extends TraitKind> = Extract<keyof (typeof TRAITS)[K], string>
/** Lo que falta se queda como lo tiene el vecino. */
export type Traits = { readonly [K in TraitKind]?: TraitId<K> }

export const TRAIT_KINDS = Object.keys(TRAITS) as TraitKind[]
export const optionsOf = <K extends TraitKind>(kind: K): TraitId<K>[] => Object.keys(TRAITS[kind]) as TraitId<K>[]

/** Pone un rasgo, o lo deja como era con `null`. */
export function withTrait<K extends TraitKind>(traits: Traits, kind: K, id: TraitId<K> | null): Traits {
  const next: { -readonly [T in TraitKind]?: TraitId<T> } = { ...traits }
  delete next[kind]
  return id === null ? next : { ...next, [kind]: id }
}

/** Solo rasgos que existen y siempre en el mismo orden; `null` si no hay ninguno. Lo guardado puede venir de otra versión. */
export function cleanTraits(traits: Traits | undefined): Traits | null {
  const own = TRAIT_KINDS.flatMap((k) => { const id = traits?.[k]; return id !== undefined && Object.hasOwn(TRAITS[k], id) ? [[k, id]] : [] })
  return own.length ? Object.fromEntries(own) as Traits : null
}
