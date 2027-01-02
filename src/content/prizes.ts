import { FEAT_IDS, featOf, levelOf, type FeatId } from '../achievements/feats'
import { isReached, type MilestoneId } from '../achievements/milestones'
import { stampsOf } from './villages'
import { giftsOf, type ClanId, type GiftId } from '../clans/clans'
import type { Progress } from '../achievements/progress'
import { owns } from '../market/purse'
import type { GoodId } from './market'
import type { GarmentSlot } from './wardrobe'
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
  /** Comprado en el mercado. Precio y puesto, en `market.ts`. */
  | { kind: 'sale'; id: GoodId }
  /** Viene con un atuendo ganado: su sombrero también se puede llevar suelto. */
  | { kind: 'outfit'; id: AwardedOutfit }
/** Los atuendos que dan los logros y que llevan sombrero. */
type AwardedOutfit = 'vareador' | 'fiesta' | 'vendimia' | 'pastor' | 'agricultor' | 'panadero' | 'alcalde' | 'ganster' | 'aceite' | 'jamon'
/** Sin `goal`, está disponible desde el principio. `retired`: ya no se consigue; solo lo ve quien lo tenga. */
interface Prize { goal?: Goal; retired?: true }

const feat = (id: FeatId, level: number): Goal => ({ kind: 'feat', feat: id, level })
const sale = (id: GoodId): Goal => ({ kind: 'sale', id })
/** Premios que se compran todos en el mercado. */
const sold = <const T extends string>(slot: GarmentSlot, ids: readonly T[]) => Object.fromEntries(ids.map((id) => [id, { goal: sale(`${slot}/${id}`) }])) as unknown as Record<T, { goal: Goal }>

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
  // Se vendieron enteros antes de que hubiera prendas sueltas. Quien los compró los conserva, con sus prendas (`INCLUDED`, en `market.ts`).
  domingo: { goal: sale('outfit/domingo'), retired: true },
  tamborilero: { goal: sale('outfit/tamborilero'), retired: true },
  herrero: { goal: sale('outfit/herrero'), retired: true },
  colmenero: { goal: sale('outfit/colmenero'), retired: true },
} satisfies Record<string, Prize>

/**
 * Prendas sueltas, que se combinan entre sí y con los atuendos. Se cosen en `scripts/modelos/prendas.py`.
 * Los sombreros de los atuendos que dan los logros llevan el nombre de su atuendo y se ganan con él.
 */
const withOutfit = <const T extends AwardedOutfit>(ids: readonly T[]) => Object.fromEntries(ids.map((id) => [id, { goal: { kind: 'outfit', id } }])) as unknown as Record<T, { goal: Goal }>
const HATS = { ...sold('hat', ['boina', 'visera', 'canotier', 'margaritas', 'lana', 'clavel', 'pamela', 'fragua', 'velo']), ...withOutfit(['vareador', 'fiesta', 'vendimia', 'pastor', 'agricultor', 'panadero', 'alcalde', 'ganster', 'aceite', 'jamon']) }
const SHIRTS = sold('shirt', ['blanca', 'cuadros', 'rayas', 'lunares', 'vaquera', 'jersey'])
const JACKETS = sold('jacket', ['pana', 'rebeca', 'mandil', 'domingo', 'plata', 'manton'])
const TROUSERS = sold('trousers', ['vaquero', 'vestir', 'refajo', 'bombacho', 'volantes'])
const ACCESSORIES = sold('accessory', ['panuelo', 'pajarita', 'corbata', 'bufanda', 'zurron', 'tamboril'])
const JEWELS = sold('jewel', ['aros', 'coral', 'broche', 'bellota', 'filigrana'])

/** Dibujo en relieve de cada tapete. Se labran en `ui/labrado/tapetes.ts`. */
export type FeltArt = 'pano' | 'encaje' | 'regatos' | 'panal' | 'pizarra' | 'olivar' | 'noche' | 'cuero' | 'botica' | 'manton' | 'camino' | 'toldo' | 'mimbre'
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
  toldo: { color: '#2f7278', dark: '#174347', art: 'toldo', goal: sale('felt/toldo') },
  mimbre: { color: '#b98a4c', dark: '#704a22', art: 'mimbre', goal: sale('felt/mimbre') },
} satisfies Record<string, Felt>

/** Estampado de cada reverso de la baraja, en `ui/labrado/reversos.ts`: color del fondo y de la línea. */
export type BackArt = 'rombos' | 'olivo' | 'bellota' | 'luna' | 'lumbre' | 'encaje' | 'jara' | 'claveles' | 'trucha'
export interface Back extends Prize { color: string; line: string; art: BackArt }
const BACKS = {
  rombos: { color: '#a63325', line: '#f3d9a0', art: 'rombos' },
  olivo: { color: '#56692f', line: '#e8dfae', art: 'olivo', goal: { kind: 'milestone', id: 'diploma' } },
  bellota: { color: '#6e4524', line: '#f0d3a0', art: 'bellota', goal: feat('farol', 2) },
  luna: { color: '#2b3763', line: '#dfe4f2', art: 'luna', goal: feat('sena-a-salvo', 2) },
  lumbre: { color: '#3a2320', line: '#f4b25a', art: 'lumbre', goal: feat('remontada', 2) },
  encaje: { color: '#7c2a3c', line: '#f6e8d0', art: 'encaje', goal: { kind: 'stamps', need: 4 } },
  jara: { color: '#2f5748', line: '#eadfb8', art: 'jara', goal: { kind: 'words', need: 12 } },
  claveles: { color: '#274b3c', line: '#f2dfb2', art: 'claveles', goal: sale('back/claveles') },
  trucha: { color: '#2c6075', line: '#dcebe8', art: 'trucha', goal: sale('back/trucha') },
} satisfies Record<string, Back>

/** Baraja con la que se juega. La de la Sierra se gana carta a carta: las que falten salen de la corriente. */
const DECKS = { comun: {}, sierra: { goal: { kind: 'cards' } } } satisfies Record<string, Prize>

/** Chinos con los que se arraya el marcador: metal, filo y el relieve que llevan acuñado (`ui/labrado/chinos.ts`). */
export type CoinArt = 'uva' | 'olivo' | 'encina' | 'castana' | 'trucha' | 'herradura' | 'molino' | 'abeja' | 'perrita'
export interface Chinos extends Prize { color: string; edge: string; art: CoinArt }
const CHINOS = {
  laton: { color: '#d9a21b', edge: '#7a5208', art: 'uva' },
  plata: { color: '#cdd3d6', edge: '#56616a', art: 'olivo', goal: feat('mano-cara', 2) },
  barro: { color: '#c26a43', edge: '#5f2a16', art: 'encina', goal: feat('partida-limpia', 1) },
  castana: { color: '#8a4a29', edge: '#ecc79c', art: 'castana', goal: feat('con-lo-puesto', 2) },
  canto: { color: '#a3aea9', edge: '#3f4a47', art: 'trucha', goal: feat('ganar-al-ver', 1) },
  hierro: { color: '#5d666e', edge: '#1f2429', art: 'herradura', goal: { kind: 'gift', id: 'chinos-de-hierro' } },
  granito: { color: '#b9b4ab', edge: '#54504a', art: 'molino', goal: sale('chinos/granito') },
  cera: { color: '#e6b24a', edge: '#7c4f12', art: 'abeja', goal: sale('chinos/cera') },
} satisfies Record<string, Chinos>

/** Emblemas de metal esmaltado que van junto al nombre: esmalte del fondo y metal del borde. Se labran en `ui/labrado/emblemas.ts`. */
export type EmblemArt = 'olivo' | 'bellota' | 'jara' | 'trucha' | 'abeja' | 'herradura' | 'uva' | 'molino' | 'perrita' | 'estrella'
export interface Emblem extends Prize { color: string; rim: string; art: EmblemArt }
const EMBLEMS = {
  olivo: { color: '#dfe3bd', rim: '#8f9a3e', art: 'olivo', goal: sale('emblem/olivo') },
  bellota: { color: '#5d7440', rim: '#c98a3c', art: 'bellota', goal: sale('emblem/bellota') },
  jara: { color: '#7d8f52', rim: '#d8b24a', art: 'jara', goal: sale('emblem/jara') },
  trucha: { color: '#2f7188', rim: '#b9c4c8', art: 'trucha', goal: sale('emblem/trucha') },
  abeja: { color: '#fbe7ae', rim: '#d39a22', art: 'abeja', goal: sale('emblem/abeja') },
  herradura: { color: '#a63a2c', rim: '#6f7880', art: 'herradura', goal: sale('emblem/herradura') },
  uva: { color: '#eadfc2', rim: '#7a2f52', art: 'uva', goal: sale('emblem/uva') },
  molino: { color: '#4a7a72', rim: '#b9b2a4', art: 'molino', goal: sale('emblem/molino') },
  perrita: { color: '#7c2f2a', rim: '#d07a42', art: 'perrita', goal: sale('emblem/perrita') },
  estrella: { color: '#232c55', rim: '#dfb13c', art: 'estrella', goal: sale('emblem/estrella') },
} satisfies Record<string, Emblem>

/** Marcos del retrato. El de madera lo pone la hoja de estilo; los demás se labran en `ui/labrado/marcos.ts`. */
export type FrameArt = 'olivo' | 'encaje' | 'forja' | 'claveles'
export interface Frame extends Prize { art?: FrameArt }
const FRAMES = {
  madera: {},
  olivo: { art: 'olivo', goal: sale('frame/olivo') },
  encaje: { art: 'encaje', goal: sale('frame/encaje') },
  forja: { art: 'forja', goal: sale('frame/forja') },
  claveles: { art: 'claveles', goal: sale('frame/claveles') },
} satisfies Record<string, Frame>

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

export interface PrizeIds { outfit: keyof typeof OUTFITS; hat: keyof typeof HATS; shirt: keyof typeof SHIRTS; jacket: keyof typeof JACKETS; trousers: keyof typeof TROUSERS; accessory: keyof typeof ACCESSORIES; jewel: keyof typeof JEWELS; felt: keyof typeof FELTS; deck: keyof typeof DECKS; back: keyof typeof BACKS; chinos: keyof typeof CHINOS; celebration: keyof typeof CELEBRATIONS; phrase: keyof typeof PHRASES; title: FeatId; emblem: keyof typeof EMBLEMS; frame: keyof typeof FRAMES }
export type Slot = keyof PrizeIds
interface Looks { outfit: Prize; hat: Prize; shirt: Prize; jacket: Prize; trousers: Prize; accessory: Prize; jewel: Prize; felt: Felt; deck: Prize; back: Back; chinos: Chinos; celebration: Prize; phrase: Prize; title: Prize; emblem: Emblem; frame: Frame }

/**
 * Todos los premios, por el sitio donde se llevan puestos. Se guardan por su nombre: se pueden añadir, no renombrar.
 * La pantalla de premios, los ajustes y los avisos salen de aquí.
 */
export const PRIZES: { [S in Slot]: Readonly<Partial<Record<PrizeIds[S], Looks[S]>>> } = { outfit: OUTFITS, hat: HATS, shirt: SHIRTS, jacket: JACKETS, trousers: TROUSERS, accessory: ACCESSORIES, jewel: JEWELS, felt: FELTS, deck: DECKS, back: BACKS, chinos: CHINOS, celebration: CELEBRATIONS, phrase: PHRASES, title: TITLES, emblem: EMBLEMS, frame: FRAMES }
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
    case 'sale': return owns(rest.purse, goal.id)
    case 'outfit': return isMet(prizeOf('outfit', goal.id).goal, { daily, feats, ...rest })
  }
}

export const earned = <S extends Slot>(slot: S, p: Progress): PrizeIds[S][] => idsOf(slot).filter((id) => isMet(prizeOf(slot, id).goal, p))
/** Los que se enseñan: todos menos los que ya no se consiguen y no se tienen. */
export const shown = <S extends Slot>(slot: S, p: Progress): PrizeIds[S][] => idsOf(slot).filter((id) => { const { goal, retired } = prizeOf(slot, id); return !retired || isMet(goal, p) })
/** El elegido, si existe y se ha ganado; si no, el primero de los que no hay que ganar. */
export const worn = <S extends Slot>(slot: S, chosen: string | null, p: Progress): PrizeIds[S] | null =>
  earned(slot, p).find((id) => id === chosen) ?? idsOf(slot).find((id) => !prizeOf(slot, id).goal) ?? null
/** El título, el emblema y las prendas sueltas se pueden quitar; lo demás siempre lleva algo puesto. */
export const canTakeOff = (slot: Slot): boolean => idsOf(slot).every((id) => prizeOf(slot, id).goal)
/** Aspecto del tapete, el reverso o los chinos que se llevan puestos. */
export const lookOf = <S extends 'felt' | 'back' | 'chinos'>(slot: S, chosen: string, p: Progress): Looks[S] => prizeOf(slot, worn(slot, chosen, p)!)

export interface Won { slot: Slot; id: PrizeIds[Slot] }
/** Los premios ganados entre dos momentos. De los regalos ya avisa la familia que los da, lo comprado se acaba de elegir y el sombrero de un atuendo viene con él. */
export const newPrizes = (before: Progress, after: Progress): Won[] =>
  SLOTS.flatMap((slot) => { const old = earned(slot, before); return earned(slot, after).filter((id) => !old.includes(id) && !['gift', 'cards', 'sale', 'outfit'].includes(prizeOf(slot, id).goal?.kind ?? '')).map((id) => ({ slot, id })) })
/** El próximo tapete que da la racha de retos, si queda alguno. */
export function nextStreakFelt(p: Progress): { id: PrizeIds['felt']; need: number } | null {
  for (const id of idsOf('felt')) { const { goal } = prizeOf('felt', id); if (goal?.kind === 'streak' && !isMet(goal, p)) return { id, need: goal.need } }
  return null
}
