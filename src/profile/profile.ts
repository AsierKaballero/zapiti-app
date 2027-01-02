import { FEATS, levelOf, type FeatId } from '../achievements/feats'
import { isReached, MILESTONE_IDS, type MilestoneId } from '../achievements/milestones'
import type { Progress } from '../achievements/progress'
import type { CharacterId } from '../content/characters'
import type { Traits } from './traits'

/** Un logro que se puede enmarcar: una jugada o algo hecho fuera de la mesa. */
export type FrameId = FeatId | MilestoneId

/** Quién puede representar al jugador: un vecino o el personaje que se crea él, que no se sienta a la mesa ni es de ninguna familia. */
export type AvatarId = CharacterId | 'propio'
export interface Avatar { readonly id: AvatarId; readonly name: string }

/** Lo que el jugador elige enseñar. Lo demás del perfil se calcula de lo guardado, así que una cuenta podrá subirlo tal cual. */
export interface Profile {
  /** Personaje que le representa; `null`: sin elegir. */
  avatar: AvatarId | null
  /** Lo que se le ha cambiado a cada personaje. */
  looks: Partial<Record<AvatarId, Traits>>
  /** Logros enmarcados, en orden. */
  framed: readonly FrameId[]
}
export const NO_PROFILE: Profile = { avatar: null, looks: {}, framed: [] }
export const FRAMES = 3

export const isFeat = (id: FrameId): id is FeatId => Object.hasOwn(FEATS, id)

/** Todo lo que se puede enmarcar con lo conseguido. */
export const frameable = (p: Progress): FrameId[] =>
  [...(Object.keys(FEATS) as FeatId[]).filter((id) => levelOf(id, p.feats[id]) > 0), ...MILESTONE_IDS.filter((id) => isReached(id, p))]

/** Los marcos que se ven: solo logros que existen y se han conseguido. */
export const framedIn = ({ framed }: Profile, p: Progress): FrameId[] => { const own = frameable(p); return framed.filter((id) => own.includes(id)).slice(0, FRAMES) }

/** Pone un logro en un hueco, o lo vacía con `null`. Un logro nunca sale en dos marcos. */
export const putInFrame = (framed: readonly FrameId[], slot: number, id: FrameId | null): FrameId[] => {
  const next: (FrameId | null)[] = framed.map((x) => (x === id ? null : x))
  next[slot] = id
  return [...next].filter((x) => x != null).slice(0, FRAMES)
}
