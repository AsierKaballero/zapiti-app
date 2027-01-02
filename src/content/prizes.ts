import { FEAT_IDS, featOf, levelOf, type FeatId } from '../achievements/feats'
import { isReached, type MilestoneId } from '../achievements/milestones'
import { stampsOf } from './villages'
import { giftsOf, type ClanId, type GiftId } from '../clans/clans'
import type { Progress } from '../achievements/progress'
import { isDone } from '../tour/tour'

/** Lo que hay que hacer para ganar un premio. Lo ganado no se pierde. */
export type Goal =
  /** Reto diario: días seguidos, días con todas las estrellas o estrellas en total. */
  | { kind: 'streak' | 'perfect' | 'total'; need: number }
  | { kind: 'feat'; feat: FeatId; level: number }
  | { kind: 'milestone'; id: MilestoneId }
  /** Sellos de pueblos o palabras de A Fala en el cuaderno. */
  | { kind: 'stamps' | 'words'; need: number }
  /** Un pueblo de la gira completado. */
  | { kind: 'village'; id: ClanId }
  /** Regalo de una familia. */
  | { kind: 'gift'; id: GiftId }
  /** Alguna carta de la baraja de la Sierra, que reparten las familias. */
  | { kind: 'cards' }
/** Sin `goal`, está disponible desde el principio. */
interface Prize { goal?: Goal }

const feat = (id: FeatId, level: number): Goal => ({ kind: 'feat', feat: id, level })

/**
 * Atuendos del personaje del perfil: cada uno es una malla que le vale a cualquier cuerpo (`escena/atuendo.ts`). `propio` es su ropa de siempre.
 * La meta es un `Goal` como la de los demás premios: otra forma de conseguirlos sería otra clase de `Goal`.
 */
const OUTFITS = {
  propio: {},
  vareador: { goal: { kind: 'milestone', id: 'diploma' } },
  fiesta: { goal: feat('lugar-bar', 1) },
  vendimia: { goal: feat('lugar-boiga', 1) },
  pastor: { goal: feat('lugar-campo', 1) },
  agricultor: { goal: feat('lugar-olivar', 1) },
  panadero: { goal: feat('partida-limpia', 1) },
  alcalde: { goal: feat('lugar-ayuntamiento', 1) },
  ganster: { goal: feat('farol', 3) },
  aceite: { goal: feat('mano-cara', 3) },
  jamon: { goal: feat('ahorrisi', 3) },
} satisfies Record<string, Prize>

/** Dibujo en relieve de cada tapete. Se labran en `ui/labrado/tapetes.ts`. */
export type FeltArt = 'pano' | 'encaje' | 'regatos' | 'panal' | 'pizarra' | 'olivar' | 'noche' | 'cuero' | 'botica' | 'manton' | 'camino'
export interface Felt extends Prize { color: string; dark: string; art: FeltArt }
const FELTS = {
  verde: { color: '#37805a', dark: '#214a38', art: 'pano' },
  granate: { color: '#8f3036', dark: '#54191f', art: 'encaje', goal: { kind: 'streak', need: 3 } },
  azul: { color: '#2f6186', dark: '#1b3a52', art: 'regatos', goal: { kind: 'streak', need: 7 } },
  miel: { color: '#a8772a', dark: '#684714', art: 'panal', goal: { kind: 'perfect', need: 1 } },
  pizarra: { color: '#4d5a60', dark: '#2b3338', art: 'pizarra', goal: { kind: 'total', need: 60 } },
  olivar: { color: '#6b7a3c', dark: '#3b4520', art: 'olivar', goal: feat('buena-retirada', 2) },
  noche: { color: '#3a3f66', dark: '#1e2140', art: 'noche', goal: feat('cazasenas', 2) },
  manton: { color: '#2b2530', dark: '#17131b', art: 'manton', goal: { kind: 'milestone', id: 'sobresaliente' } },
  camino: { color: '#3f6f74', dark: '#213f43', art: 'camino', goal: { kind: 'milestone', id: 'gira' } },
  cuero: { color: '#8f5632', dark: '#4f2c18', art: 'cuero', goal: { kind: 'gift', id: 'tapete-de-cuero' } },
  botica: { color: '#3d8f78', dark: '#1f5044', art: 'botica', goal: { kind: 'gift', id: 'tapete-de-botica' } },
} satisfies Record<string, Felt>

/** Estampado de cada reverso de la baraja, en `ui/labrado/reversos.ts`: color del fondo y de la línea. */
export type BackArt = 'rombos' | 'olivo' | 'bellota' | 'luna' | 'lumbre' | 'encaje' | 'jara'
export interface Back extends Prize { color: string; line: string; art: BackArt }
const BACKS = {
  rombos: { color: '#a63325', line: '#f3d9a0', art: 'rombos' },
  olivo: { color: '#56692f', line: '#e8dfae', art: 'olivo', goal: { kind: 'milestone', id: 'diploma' } },
  bellota: { color: '#6e4524', line: '#f0d3a0', art: 'bellota', goal: feat('farol', 2) },
  luna: { color: '#2b3763', line: '#dfe4f2', art: 'luna', goal: feat('sena-a-salvo', 2) },
  lumbre: { color: '#3a2320', line: '#f4b25a', art: 'lumbre', goal: feat('remontada', 2) },
  encaje: { color: '#7c2a3c', line: '#f6e8d0', art: 'encaje', goal: { kind: 'stamps', need: 4 } },
  jara: { color: '#2f5748', line: '#eadfb8', art: 'jara', goal: { kind: 'words', need: 12 } },
} satisfies Record<string, Back>

/** Baraja con la que se juega. La de la Sierra se gana carta a carta: las que falten salen de la corriente. */
const DECKS = { comun: {}, sierra: { goal: { kind: 'cards' } } } satisfies Record<string, Prize>

/** Chinos con los que se arraya el marcador: metal, filo y el relieve que llevan acuñado (`ui/labrado/chinos.ts`). */
export type CoinArt = 'uva' | 'olivo' | 'encina' | 'castana' | 'trucha' | 'herradura'
export interface Chinos extends Prize { color: string; edge: string; art: CoinArt }
const CHINOS = {
  laton: { color: '#d9a21b', edge: '#7a5208', art: 'uva' },
  plata: { color: '#cdd3d6', edge: '#56616a', art: 'olivo', goal: feat('mano-cara', 2) },
  barro: { color: '#c26a43', edge: '#5f2a16', art: 'encina', goal: feat('partida-limpia', 1) },
  castana: { color: '#8a4a29', edge: '#ecc79c', art: 'castana', goal: feat('con-lo-puesto', 2) },
  canto: { color: '#a3aea9', edge: '#3f4a47', art: 'trucha', goal: feat('ganar-al-ver', 1) },
  hierro: { color: '#5d666e', edge: '#1f2429', art: 'herradura', goal: { kind: 'gift', id: 'chinos-de-hierro' } },
} satisfies Record<string, Chinos>

/** Lo que pasa en la mesa en 3D cuando ganáis algo grande. Se monta en `escena/celebraciones.ts`. */
const CELEBRATIONS = {
  aplauso: {},
  chinos: { goal: feat('farol', 1) },
  castanas: { goal: feat('remontada', 1) },
  hojas: { goal: { kind: 'stamps', need: 3 } },
  azahar: { goal: { kind: 'stamps', need: 6 } },
  pavesas: { goal: { kind: 'stamps', need: 10 } },
} satisfies Record<string, Prize>

/** Lo que dices tú al ganar algo grande. Las de A Fala están en `sayings.ts`. */
const PHRASES = {
  nuestra: {},
  otra: { goal: feat('partida-limpia', 1) },
  ronda: { goal: feat('mano-cara', 1) },
  manegu: { goal: { kind: 'words', need: 8 } },
  valverdeiru: { goal: { kind: 'words', need: 16 } },
  lagarteiru: { goal: { kind: 'words', need: 24 } },
} satisfies Record<string, Prize>

/** El título que va bajo tu nombre lo da el último nivel de cada logro con niveles. Se llama como él. */
const TITLES = Object.fromEntries(FEAT_IDS.filter((id) => featOf(id).levels.length > 1).map((id) => [id, { goal: feat(id, featOf(id).levels.length) }])) as Partial<Record<FeatId, { goal: Goal }>>

export interface PrizeIds { outfit: keyof typeof OUTFITS; felt: keyof typeof FELTS; deck: keyof typeof DECKS; back: keyof typeof BACKS; chinos: keyof typeof CHINOS; celebration: keyof typeof CELEBRATIONS; phrase: keyof typeof PHRASES; title: FeatId }
export type Slot = keyof PrizeIds
interface Looks { outfit: Prize; felt: Felt; deck: Prize; back: Back; chinos: Chinos; celebration: Prize; phrase: Prize; title: Prize }

/**
 * Todos los premios, por el sitio donde se llevan puestos. Se guardan por su nombre: se pueden añadir, no renombrar.
 * La pantalla de premios, los ajustes y los avisos salen de aquí.
 */
export const PRIZES: { [S in Slot]: Readonly<Partial<Record<PrizeIds[S], Looks[S]>>> } = { outfit: OUTFITS, felt: FELTS, deck: DECKS, back: BACKS, chinos: CHINOS, celebration: CELEBRATIONS, phrase: PHRASES, title: TITLES }
export const SLOTS = Object.keys(PRIZES) as Slot[]
export const idsOf = <S extends Slot>(slot: S): PrizeIds[S][] => Object.keys(PRIZES[slot]) as PrizeIds[S][]
export const prizeOf = <S extends Slot>(slot: S, id: PrizeIds[S]): Looks[S] => PRIZES[slot][id]!

export function isMet(goal: Goal | undefined, { daily, feats, ...rest }: Progress): boolean {
  switch (goal?.kind) {
    case undefined: return true
    case 'streak': return daily.best >= goal.need
    case 'perfect': case 'total': return daily[goal.kind] >= goal.need
    case 'feat': return levelOf(goal.feat, feats[goal.feat]) >= goal.level
    case 'milestone': return isReached(goal.id, { daily, feats, ...rest })
    case 'stamps': return stampsOf(rest.dossier).length >= goal.need
    case 'words': return rest.words.length >= goal.need
    case 'village': return isDone(rest.tour, goal.id)
    case 'gift': return giftsOf(rest.dossier).some((g) => g.id === goal.id)
    case 'cards': return giftsOf(rest.dossier).some((g) => g.cards)
  }
}

export const earned = <S extends Slot>(slot: S, p: Progress): PrizeIds[S][] => idsOf(slot).filter((id) => isMet(prizeOf(slot, id).goal, p))
/** El elegido, si existe y se ha ganado; si no, el primero de los que no hay que ganar. */
export const worn = <S extends Slot>(slot: S, chosen: string | null, p: Progress): PrizeIds[S] | null =>
  earned(slot, p).find((id) => id === chosen) ?? idsOf(slot).find((id) => !prizeOf(slot, id).goal) ?? null
/** Aspecto del tapete, el reverso o los chinos que se llevan puestos. */
export const lookOf = <S extends 'felt' | 'back' | 'chinos'>(slot: S, chosen: string, p: Progress): Looks[S] => prizeOf(slot, worn(slot, chosen, p)!)

export interface Won { slot: Slot; id: PrizeIds[Slot] }
/** Los premios ganados entre dos momentos. De los regalos ya avisa la familia que los da. */
export const newPrizes = (before: Progress, after: Progress): Won[] =>
  SLOTS.flatMap((slot) => { const old = earned(slot, before); return earned(slot, after).filter((id) => !old.includes(id) && !['gift', 'cards'].includes(prizeOf(slot, id).goal?.kind ?? '')).map((id) => ({ slot, id })) })
/** El próximo tapete que da la racha de retos, si queda alguno. */
export function nextStreakFelt(p: Progress): { id: PrizeIds['felt']; need: number } | null {
  for (const id of idsOf('felt')) { const { goal } = prizeOf('felt', id); if (goal?.kind === 'streak' && !isMet(goal, p)) return { id, need: goal.need } }
  return null
}
