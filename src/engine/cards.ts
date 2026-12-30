/** Baraja española de 40 cartas y jerarquía del Zápiti. */

export type Suit = 'oros' | 'copas' | 'espadas' | 'bastos'
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12
/** Identificador compacto y serializable: `4-bastos`. */
export type CardId = `${Rank}-${Suit}`

export const SUITS: readonly Suit[] = ['oros', 'copas', 'espadas', 'bastos']
export const RANKS: readonly Rank[] = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12]
export const DECK: readonly CardId[] = SUITS.flatMap((s) => RANKS.map((r) => `${r}-${s}` as CardId))

export function parseCard(id: CardId): { rank: Rank; suit: Suit } {
  const [rank, suit] = id.split('-')
  return { rank: Number(rank) as Rank, suit: suit as Suit }
}

export interface HierarchyGroup {
  /** Fuerza: 14 es la carta más alta; 1, la más baja. */
  strength: number
  cards: readonly CardId[]
}

const all = (rank: Rank, suits: readonly Suit[] = SUITS) => suits.map((s) => `${rank}-${s}` as CardId)

/** De mayor a menor. Dentro de un grupo, las cartas empatan. */
export const HIERARCHY: readonly HierarchyGroup[] = [
  { strength: 14, cards: ['4-bastos'] },
  { strength: 13, cards: ['7-copas'] },
  { strength: 12, cards: ['7-oros'] },
  { strength: 11, cards: ['1-espadas'] },
  { strength: 10, cards: all(3) },
  { strength: 9, cards: all(2) },
  { strength: 8, cards: all(1, ['oros', 'copas', 'bastos']) },
  { strength: 7, cards: all(12) },
  { strength: 6, cards: all(11) },
  { strength: 5, cards: all(10) },
  { strength: 4, cards: all(7, ['espadas', 'bastos']) },
  { strength: 3, cards: all(6) },
  { strength: 2, cards: all(5) },
  { strength: 1, cards: all(4, ['oros', 'copas', 'espadas']) },
]

const STRENGTH = new Map<CardId, number>(HIERARCHY.flatMap((g) => g.cards.map((c) => [c, g.strength] as const)))

export const strength = (card: CardId): number => STRENGTH.get(card)!
/** Las cuatro cartas únicas que ganan a todas las demás. */
export const isMata = (card: CardId): boolean => strength(card) >= 11
