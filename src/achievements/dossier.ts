import type { CharacterId } from '../content/characters'

/** Lo que has averiguado de un personaje jugando. Se guarda por su nombre. */
export interface Dossier {
  /** Partidas acabadas en su contra y cuántas ganaste. */
  games: number
  won: number
  /** Manos en las que le has visto hacer su gesto. */
  tells: number
}
export type DossierState = Partial<Record<CharacterId, Dossier>>

/** Veces que hay que verle el gesto para saber qué significa: una sola puede ser casualidad. */
export const TELLS_TO_READ = 3

/** Datos de la ficha, en el orden en que suelen descubrirse. */
export const FACTS = ['estilo', 'gesto', 'significado', 'victoria'] as const
export type Fact = (typeof FACTS)[number]
const KNOWN: Record<Fact, (d: Dossier) => boolean> = {
  estilo: (d) => d.games > 0, gesto: (d) => d.tells > 0, significado: (d) => d.tells >= TELLS_TO_READ, victoria: (d) => d.won > 0,
}

const BLANK: Dossier = { games: 0, won: 0, tells: 0 }
export const dossierOf = (state: DossierState, id: CharacterId): Dossier => ({ ...BLANK, ...state[id] })
export const knows = (state: DossierState, id: CharacterId, fact: Fact): boolean => KNOWN[fact](dossierOf(state, id))
export const factsOf = (state: DossierState, id: CharacterId): Fact[] => FACTS.filter((f) => knows(state, id, f))

export const recordTell = (state: DossierState, id: CharacterId): DossierState => { const d = dossierOf(state, id); return { ...state, [id]: { ...d, tells: d.tells + 1 } } }
export const recordGame = (state: DossierState, rivals: readonly CharacterId[], won: boolean): DossierState =>
  rivals.reduce((s, id) => { const d = dossierOf(s, id); return { ...s, [id]: { ...d, games: d.games + 1, won: d.won + (won ? 1 : 0) } } }, state)

/** Qué se ha averiguado de cada uno entre dos momentos. */
export const learned = (before: DossierState, after: DossierState, who: readonly CharacterId[]): { id: CharacterId; facts: Fact[] }[] =>
  who.map((id) => ({ id, facts: factsOf(after, id).filter((f) => !knows(before, id, f)) })).filter((x) => x.facts.length)
