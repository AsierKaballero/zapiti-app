import { FEAT_IDS, featOf, levelOf, type FeatId } from '../achievements/feats'
import { isReached, type MilestoneId } from '../achievements/milestones'
import { stampsOf } from './villages'
import { giftsOf, type GiftId } from '../clans/clans'
import type { Progress } from '../achievements/progress'

/** Lo que hay que hacer para ganar un premio. Lo ganado no se pierde. */
export type Goal =
  /** Reto diario: días seguidos, días con todas las estrellas o estrellas en total. */
  | { kind: 'streak' | 'perfect' | 'total'; need: number }
  | { kind: 'feat'; feat: FeatId; level: number }
  | { kind: 'milestone'; id: MilestoneId }
  /** Sellos de pueblos o palabras de A Fala en el cuaderno. */
  | { kind: 'stamps' | 'words'; need: number }
  /** Regalo de una familia. */
  | { kind: 'gift'; id: GiftId }
/** Sin `goal`, está disponible desde el principio. */
interface Prize { goal?: Goal }

const feat = (id: FeatId, level: number): Goal => ({ kind: 'feat', feat: id, level })

export interface Felt extends Prize { color: string; dark: string; /** Cuero con el dibujo repujado. */ tooled?: boolean }
const FELTS = {
  verde: { color: '#37805a', dark: '#214a38' },
  granate: { color: '#8f3036', dark: '#54191f', goal: { kind: 'streak', need: 3 } },
  azul: { color: '#2f6186', dark: '#1b3a52', goal: { kind: 'streak', need: 7 } },
  miel: { color: '#a8772a', dark: '#684714', goal: { kind: 'perfect', need: 1 } },
  pizarra: { color: '#4d5a60', dark: '#2b3338', goal: { kind: 'total', need: 60 } },
  olivar: { color: '#6b7a3c', dark: '#3b4520', goal: feat('buena-retirada', 2) },
  noche: { color: '#3a3f66', dark: '#1e2140', goal: feat('cazasenas', 2) },
  cuero: { color: '#8f5632', dark: '#4f2c18', tooled: true, goal: { kind: 'gift', id: 'tapete-de-cuero' } },
  botica: { color: '#3d8f78', dark: '#1f5044', goal: { kind: 'gift', id: 'tapete-de-botica' } },
} satisfies Record<string, Felt>

/** Reverso de la baraja: fondo, línea y dibujo que se repite, en una casilla de 12 × 12 con el origen en el centro. */
export interface Back extends Prize { color: string; line: string; motif: string }
const BACKS = {
  rombos: { color: '#9c2a1c', line: '#e9c987', motif: 'M0-6L6 0 0 6-6 0zM0-2.600q2.200 2.600 0 5.200-2.200-2.600 0-5.200z' },
  olivo: { color: '#4f6230', line: '#e3dfb0', motif: 'M-4.500 5Q0 0 4.500-5M-2 2q-3.500-.5-3.500-4 3.500.5 3.500 4M0 0q.5 3.500 4 3.500Q3.500 0 0 0M2-2.300q-2.500-1-2-3.700 2.500 1 2 3.700', goal: { kind: 'milestone', id: 'diploma' } },
  bellota: { color: '#6a4325', line: '#eccb93', motif: 'M-3.200-1.500h6.400q0 4.500-3.200 6.500-3.200-2-3.200-6.500zM-3.800-1.500q.5-3 3.800-3t3.800 3zM0-4.500V-6', goal: feat('farol', 2) },
  luna: { color: '#28345c', line: '#dfe2c8', motif: 'M1.500-4.500A4.600 4.600 0 1 0 4.300 2 3.800 3.800 0 0 1 1.500-4.500zM4-3.500v1.800M3.100-2.600h1.800', goal: feat('sena-a-salvo', 2) },
  lumbre: { color: '#3b2a2a', line: '#f0a552', motif: 'M.5-5q.5 2.500 2.300 4.200T4 2.500Q3.400 5.300 0 5.300T-4 2.500q0-2 1.800-3.800 0 1.800 1.200 2.400Q.4-1.800.5-5z', goal: feat('remontada', 2) },
} satisfies Record<string, Back>

/** Chinos con los que se arraya el marcador. */
export interface Chinos extends Prize { color: string; edge: string }
const CHINOS = {
  laton: { color: '#d9a21b', edge: '#7a5208' },
  plata: { color: '#cdd3d6', edge: '#56616a', goal: feat('mano-cara', 2) },
  barro: { color: '#c26a43', edge: '#5f2a16', goal: feat('partida-limpia', 1) },
  castana: { color: '#8a4a29', edge: '#ecc79c', goal: feat('con-lo-puesto', 2) },
  canto: { color: '#a3aea9', edge: '#3f4a47', goal: feat('ganar-al-ver', 1) },
  hierro: { color: '#5d666e', edge: '#1f2429', goal: { kind: 'gift', id: 'chinos-de-hierro' } },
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

export interface PrizeIds { felt: keyof typeof FELTS; back: keyof typeof BACKS; chinos: keyof typeof CHINOS; celebration: keyof typeof CELEBRATIONS; phrase: keyof typeof PHRASES; title: FeatId }
export type Slot = keyof PrizeIds
interface Looks { felt: Felt; back: Back; chinos: Chinos; celebration: Prize; phrase: Prize; title: Prize }

/**
 * Todos los premios, por el sitio donde se llevan puestos. Se guardan por su nombre: se pueden añadir, no renombrar.
 * La pantalla de premios, los ajustes y los avisos salen de aquí.
 */
export const PRIZES: { [S in Slot]: Readonly<Partial<Record<PrizeIds[S], Looks[S]>>> } = { felt: FELTS, back: BACKS, chinos: CHINOS, celebration: CELEBRATIONS, phrase: PHRASES, title: TITLES }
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
    case 'gift': return giftsOf(rest.dossier).some((g) => g.id === goal.id)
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
  SLOTS.flatMap((slot) => { const old = earned(slot, before); return earned(slot, after).filter((id) => !old.includes(id) && prizeOf(slot, id).goal?.kind !== 'gift').map((id) => ({ slot, id })) })
/** El próximo tapete que da la racha de retos, si queda alguno. */
export function nextStreakFelt(p: Progress): { id: PrizeIds['felt']; need: number } | null {
  for (const id of idsOf('felt')) { const { goal } = prizeOf('felt', id); if (goal?.kind === 'streak' && !isMet(goal, p)) return { id, need: goal.need } }
  return null
}
