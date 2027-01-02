import { LESSONS } from '../content/lessons'
import { stampsOf } from '../content/villages'
import { CLANS } from '../clans/clans'
import { WORD_IDS } from '../content/words'
import { tally, type Match } from '../scorebook/scorebook'
import { doneStops, ROUTE } from '../tour/tour'
import type { Progress } from './progress'

/** Lo hecho fuera de la mesa. Se cuenta aparte del registro de partidas, que se puede borrar. */
export interface Deeds {
  /** Partidas físicas apuntadas hasta el final. */
  scored: number
  /** Partidas apuntadas en el torneo más largo. */
  tournament: number
  shared: number
  /** Partidas apuntadas con alguien que estaba aprendiendo. */
  taught: number
}
export const NO_DEEDS: Deeds = { scored: 0, tournament: 0, shared: 0, taught: 0 }

interface Milestone { need: number; have: (p: Progress) => number }
const lessonsIn = (ids: readonly string[]) => LESSONS.filter((l) => ids.includes(l.id)).length

/** Logros que no salen de una partida contra bots. Añadir uno pide una fila aquí y su texto en cada idioma. */
export const MILESTONES = {
  diploma: { need: LESSONS.length, have: (p) => lessonsIn(p.lessons) },
  sobresaliente: { need: LESSONS.length, have: (p) => lessonsIn(p.quiz) },
  anotador: { need: 1, have: (p) => p.deeds.scored },
  torneo: { need: 3, have: (p) => p.deeds.tournament },
  compartir: { need: 1, have: (p) => p.deeds.shared },
  maestro: { need: 1, have: (p) => p.deeds.taught },
  sellos: { need: CLANS.length, have: (p) => stampsOf(p.dossier).length },
  gira: { need: ROUTE.length, have: (p) => doneStops(p.tour).length },
  palabras: { need: WORD_IDS.length, have: (p) => p.words.length },
} satisfies Record<string, Milestone>
export type MilestoneId = keyof typeof MILESTONES
export const MILESTONE_IDS = Object.keys(MILESTONES) as MilestoneId[]
export const isReached = (id: MilestoneId, p: Progress): boolean => MILESTONES[id].have(p) >= MILESTONES[id].need

const isComplete = (m: Match) => tally(m).winner !== null
/** Apunta una partida física recién acabada. `history` ya la incluye. Sin ganador no cuenta. */
export function recordScored(d: Deeds, match: Match, history: readonly Match[]): Deeds {
  if (!isComplete(match)) return d
  const tournament = match.event ? history.filter((m) => m.event === match.event && isComplete(m)).length : 0
  return { ...d, scored: d.scored + 1, tournament: Math.max(d.tournament, tournament), taught: d.taught + (match.teaching ? 1 : 0) }
}
/** Lo que se puede saber de las partidas apuntadas antes de que hubiera logros. */
export const deedsFrom = (history: readonly Match[]): Deeds => history.toReversed().reduce((d, m, i, all) => recordScored(d, m, all.slice(0, i + 1)), NO_DEEDS)
