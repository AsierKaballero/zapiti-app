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
  name: string
  note?: string
  cards: readonly CardId[]
}

const all = (rank: Rank, suits: readonly Suit[] = SUITS) => suits.map((s) => `${rank}-${s}` as CardId)

/** De mayor a menor. Dentro de un grupo, las cartas empatan. */
export const HIERARCHY: readonly HierarchyGroup[] = [
  { strength: 14, name: 'El 4 de bastos', note: 'La carta más fuerte del juego', cards: ['4-bastos'] },
  { strength: 13, name: 'El 7 de copas', note: 'La segunda mata', cards: ['7-copas'] },
  { strength: 12, name: 'El 7 de oros', note: 'La tercera mata', cards: ['7-oros'] },
  { strength: 11, name: 'El as de espadas', note: 'El «as de pichi»', cards: ['1-espadas'] },
  { strength: 10, name: 'Los treses', cards: all(3) },
  { strength: 9, name: 'Los doses', cards: all(2) },
  { strength: 8, name: 'Los otros ases', note: 'Oros, copas y bastos', cards: all(1, ['oros', 'copas', 'bastos']) },
  { strength: 7, name: 'Los reyes', cards: all(12) },
  { strength: 6, name: 'Los caballos', cards: all(11) },
  { strength: 5, name: 'Las sotas', cards: all(10) },
  { strength: 4, name: 'Los sietes falsos', note: 'Espadas y bastos', cards: all(7, ['espadas', 'bastos']) },
  { strength: 3, name: 'Los seises', cards: all(6) },
  { strength: 2, name: 'Los cincos', cards: all(5) },
  { strength: 1, name: 'Los cuatros falsos', note: 'Oros, copas y espadas', cards: all(4, ['oros', 'copas', 'espadas']) },
]

const STRENGTH = new Map<CardId, number>(HIERARCHY.flatMap((g) => g.cards.map((c) => [c, g.strength] as const)))

export const strength = (card: CardId): number => STRENGTH.get(card)!
/** Las cuatro cartas únicas que ganan a todas las demás. */
export const isMata = (card: CardId): boolean => strength(card) >= 11

const RANK_NAMES: Record<Rank, string> = { 1: 'as', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis', 7: 'siete', 10: 'sota', 11: 'caballo', 12: 'rey' }

export function cardName(card: CardId): string {
  const { rank, suit } = parseCard(card)
  return `${RANK_NAMES[rank]} de ${suit}`
}

export const cardWithArticle = (card: CardId): string => `${parseCard(card).rank === 10 ? 'la' : 'el'} ${cardName(card)}`
