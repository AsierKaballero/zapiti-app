import { FACTS, factsOf, knows, type DossierState } from '../achievements/dossier'
import type { CharacterId } from '../content/characters'
import type { CardId } from '../engine'

/** Familias de sangre, para distinguirlas de las maneras de jugar de `content/styles.ts`. */
export type ClanId = 'olivar' | 'queseria' | 'fragua' | 'dehesa' | 'colmenar' | 'huerta' | 'monte' | 'botica' | 'corral' | 'camposanto'
export type Kin = 'abuela' | 'abuelo' | 'hija' | 'hijo' | 'nuera' | 'yerno' | 'nieta' | 'nieto'
export type GiftId = 'tinajas' | 'vareo' | 'cuatro-de-antes' | 'tabla' | 'horno' | 'siete-de-antes' | 'chinos-de-hierro' | 'repique' | 'as-de-antes'
  | 'jamones' | 'tapete-de-cuero' | 'siete-de-oros-de-antes' | 'miel' | 'abejas' | 'treses-de-antes'
  | 'frutas' | 'huerto' | 'doses-de-antes' | 'manta' | 'amanecer' | 'caja-de-castano'
  | 'tarros' | 'tapete-de-botica' | 'ases-de-antes' | 'huevos' | 'gallinas' | 'caballos-de-antes' | 'farol' | 'luna' | 'sotas-de-antes'
/** Lo que hay que saber de la familia: haber jugado contra la mitad o contra todos, o tener sus fichas completas. */
export type Milestone = 'mitad' | 'todos' | 'fichas'

export interface Gift { id: GiftId; at: Milestone; /** Cartas de la baraja de la Sierra que trae: la baraja se elige en Premios. */ cards?: readonly CardId[]; /** Se lleva puesto: se elige con los demás premios. */ prize?: boolean }
/** Alguien de la familia, con su pareja y sus hijos. */
export interface Branch { id: CharacterId; kin: Kin; with?: { id: CharacterId; kin: Kin }; children?: readonly Branch[] }
export interface Clan {
  id: ClanId
  /** El árbol, desde los mayores. Cada uno cuenta un trozo de la historia. Lo dibuja `tree.ts`. */
  tree: Branch
  /** Nunca dan ventaja: cambian cómo se ve la mesa. */
  gifts: readonly Gift[]
}

/** Añadir una familia es sumarla aquí, con sus personajes y sus textos. El árbol, los avisos y los regalos salen solos. */
export const CLANS: readonly Clan[] = [
  {
    id: 'olivar',
    tree: {
      id: 'vitoria', kin: 'abuela', with: { id: 'bernabe', kin: 'abuelo' }, children: [
        { id: 'amparo', kin: 'hija', children: [{ id: 'ines', kin: 'nieta' }] },
        { id: 'julian', kin: 'hijo', children: [{ id: 'tome', kin: 'nieto' }] },
      ],
    },
    gifts: [{ id: 'tinajas', at: 'mitad' }, { id: 'vareo', at: 'todos' }, { id: 'cuatro-de-antes', at: 'fichas', cards: ['4-bastos'] }],
  },
  {
    id: 'queseria',
    tree: {
      id: 'justa', kin: 'abuela', children: [
        { id: 'remedios', kin: 'hija', with: { id: 'fermin', kin: 'yerno' }, children: [{ id: 'marina', kin: 'nieta' }] },
        { id: 'ovidio', kin: 'hijo', children: [{ id: 'mateo', kin: 'nieto' }] },
      ],
    },
    gifts: [{ id: 'tabla', at: 'mitad' }, { id: 'horno', at: 'todos' }, { id: 'siete-de-antes', at: 'fichas', cards: ['7-copas'] }],
  },
  {
    id: 'fragua',
    tree: {
      id: 'fulgencio', kin: 'abuelo', children: [
        { id: 'zacarias', kin: 'hijo', with: { id: 'saturnina', kin: 'nuera' }, children: [{ id: 'nico', kin: 'nieto' }] },
        { id: 'damian', kin: 'hijo', children: [{ id: 'rocio', kin: 'nieta' }] },
      ],
    },
    gifts: [{ id: 'chinos-de-hierro', at: 'mitad', prize: true }, { id: 'repique', at: 'todos' }, { id: 'as-de-antes', at: 'fichas', cards: ['1-espadas'] }],
  },
  {
    id: 'dehesa',
    tree: {
      id: 'leonor', kin: 'abuela', children: [
        { id: 'evaristo', kin: 'hijo', children: [{ id: 'alvaro', kin: 'nieto' }] },
        { id: 'adela', kin: 'hija', children: [{ id: 'diego', kin: 'nieto' }] },
      ],
    },
    gifts: [{ id: 'jamones', at: 'mitad' }, { id: 'tapete-de-cuero', at: 'todos', prize: true }, { id: 'siete-de-oros-de-antes', at: 'fichas', cards: ['7-oros'] }],
  },
  {
    id: 'colmenar',
    tree: {
      id: 'meliton', kin: 'abuelo', children: [
        { id: 'casilda', kin: 'hija', children: [{ id: 'jimena', kin: 'nieta' }] },
        { id: 'gabriel', kin: 'hijo', children: [{ id: 'hugo', kin: 'nieto' }] },
      ],
    },
    gifts: [{ id: 'miel', at: 'mitad' }, { id: 'abejas', at: 'todos' }, { id: 'treses-de-antes', at: 'fichas', cards: ['3-oros', '3-copas', '3-espadas', '3-bastos'] }],
  },
  {
    id: 'huerta',
    tree: {
      id: 'basilisa', kin: 'abuela', children: [
        { id: 'candela', kin: 'hija', children: [{ id: 'elvira', kin: 'nieta' }] },
        { id: 'lorenzo', kin: 'hijo', children: [{ id: 'bruno', kin: 'nieto' }] },
      ],
    },
    gifts: [{ id: 'frutas', at: 'mitad' }, { id: 'huerto', at: 'todos' }, { id: 'doses-de-antes', at: 'fichas', cards: ['2-oros', '2-copas', '2-espadas', '2-bastos'] }],
  },
  {
    id: 'monte',
    tree: {
      id: 'eusebio', kin: 'abuelo', children: [
        { id: 'ramona', kin: 'hija', children: [{ id: 'vera', kin: 'nieta' }] },
        { id: 'silvestre', kin: 'hijo', children: [{ id: 'martin', kin: 'nieto' }] },
      ],
    },
    // La caja trae, además de los reyes, las cartas bajas que nadie más guardó.
    gifts: [{ id: 'manta', at: 'mitad' }, { id: 'amanecer', at: 'todos' }, {
      id: 'caja-de-castano', at: 'fichas', cards: [
        '12-oros', '12-copas', '12-espadas', '12-bastos', '4-oros', '4-copas', '4-espadas', '5-oros', '5-copas', '5-espadas', '5-bastos',
        '6-oros', '6-copas', '6-espadas', '6-bastos', '7-espadas', '7-bastos',
      ],
    }],
  },
  {
    id: 'botica',
    tree: {
      id: 'hipolito', kin: 'abuelo', children: [
        { id: 'aurelia', kin: 'hija', children: [{ id: 'blanca', kin: 'nieta' }] },
        { id: 'celso', kin: 'hijo', children: [{ id: 'simon', kin: 'nieto' }] },
      ],
    },
    gifts: [{ id: 'tarros', at: 'mitad' }, { id: 'tapete-de-botica', at: 'todos', prize: true }, { id: 'ases-de-antes', at: 'fichas', cards: ['1-oros', '1-copas', '1-bastos'] }],
  },
  {
    id: 'corral',
    tree: {
      id: 'petra', kin: 'abuela', children: [
        { id: 'gervasio', kin: 'hijo', children: [{ id: 'quica', kin: 'nieta' }] },
        { id: 'pilar', kin: 'hija', children: [{ id: 'ramiro', kin: 'nieto' }] },
      ],
    },
    gifts: [{ id: 'huevos', at: 'mitad' }, { id: 'gallinas', at: 'todos' }, { id: 'caballos-de-antes', at: 'fichas', cards: ['11-oros', '11-copas', '11-espadas', '11-bastos'] }],
  },
  {
    id: 'camposanto',
    tree: {
      id: 'severo', kin: 'abuelo', children: [
        { id: 'engracia', kin: 'hija', children: [{ id: 'telmo', kin: 'nieto' }] },
        { id: 'librado', kin: 'hijo', children: [{ id: 'agueda', kin: 'nieta' }] },
      ],
    },
    gifts: [{ id: 'farol', at: 'mitad' }, { id: 'luna', at: 'todos' }, { id: 'sotas-de-antes', at: 'fichas', cards: ['10-oros', '10-copas', '10-espadas', '10-bastos'] }],
  },
]

/** Todos, por generaciones: primero los mayores. */
export const membersOf = ({ tree }: Pick<Clan, 'tree'>): CharacterId[] => {
  const all: CharacterId[] = []
  for (let row: readonly Branch[] = [tree]; row.length; row = row.flatMap((b) => b.children ?? [])) all.push(...row.flatMap((b) => (b.with ? [b.id, b.with.id] : [b.id])))
  return all
}
export const kinOf = ({ tree }: Pick<Clan, 'tree'>, id: CharacterId): Kin => {
  const find = (b: Branch): Kin | undefined => (b.id === id ? b.kin : b.with?.id === id ? b.with.kin : b.children?.reduce<Kin | undefined>((kin, c) => kin ?? find(c), undefined))
  return find(tree)!
}
export const clanOf = (id: CharacterId): Clan | undefined => CLANS.find((c) => membersOf(c).includes(id))
/** Ya se ha acabado una partida en su contra. */
export const hasMet = (dossier: DossierState, id: CharacterId): boolean => knows(dossier, id, 'estilo')

/** Cuánto se lleva de un regalo y cuánto hace falta. */
export function giftProgress(clan: Clan, at: Milestone, dossier: DossierState): { have: number; need: number } {
  const all = membersOf(clan)
  if (at === 'fichas') return { have: all.reduce((n, id) => n + factsOf(dossier, id).length, 0), need: all.length * FACTS.length }
  const need = at === 'mitad' ? Math.ceil(all.length / 2) : all.length
  return { have: Math.min(need, all.filter((id) => hasMet(dossier, id)).length), need }
}
export const giftsOf = (dossier: DossierState): Gift[] =>
  CLANS.flatMap((clan) => clan.gifts.filter(({ at }) => { const { have, need } = giftProgress(clan, at, dossier); return have >= need }))

/** Parientes que comparten mesa. */
export function relatives(cast: readonly CharacterId[]): { clan: ClanId; ids: CharacterId[] } | null {
  for (const clan of CLANS) { const ids = cast.filter((id) => membersOf(clan).includes(id)); if (ids.length > 1) return { clan: clan.id, ids } }
  return null
}

/** Lo que cambia entre dos momentos: a quién se ha conocido y qué regalos se han ganado. */
export const clanNews = (before: DossierState, after: DossierState): { met: CharacterId[]; gifts: GiftId[] } => {
  const had = giftsOf(before)
  return { met: CLANS.flatMap(membersOf).filter((id) => hasMet(after, id) && !hasMet(before, id)), gifts: giftsOf(after).filter((g) => !had.includes(g)).map((g) => g.id) }
}
