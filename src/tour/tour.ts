import type { SkillId, TableSkills } from '../ai'
import type { DossierState } from '../achievements/dossier'
import { CLANS, clanOf, hasMet, membersOf, type Clan, type ClanId } from '../clans/clans'
import { CHARACTERS, type CharacterId } from '../content/characters'
import { isUnlocked } from '../content/neighbours'
import type { Variant } from '../content/places'
import { shuffle, type FormatId, type Random } from '../engine'
import type { LeagueId } from '../ranking/leagues'

/** Las dos mesas de cada pueblo, en orden: se guardan por su posición. */
export const TABLES = ['familia', 'mayores'] as const
export type TableId = (typeof TABLES)[number]
/** La primera es una rápida; la de los mayores, una chica entera. */
export const TABLE_FORMAT: Readonly<Record<TableId, FormatId>> = { familia: 'rapida', mayores: 'chica' }

/** Mesas ganadas en cada pueblo. Lo ganado no se pierde. */
export type TourState = Partial<Record<ClanId, number>>
/** La mesa de la gira que se está jugando. */
export interface TourTable { village: ClanId; table: TableId }

interface Stop {
  id: ClanId
  /** Nivel de la mesa (rival, compañero, rival). Sube de pueblo en pueblo, sea cual sea tu liga. */
  skills: TableSkills
  /** Dónde se juega cada mesa. Son escenarios de la Sierra, no retratos de ese pueblo. */
  places: Readonly<Record<TableId, Variant>>
}
const level = (right: SkillId, partner = right, left = partner): TableSkills => [right, partner, left]

/**
 * El camino, de este a oeste. Los pueblos, sus vecinos y lo comprobado de cada uno salen de `CLANS` y `VILLAGES`.
 * Las reglas son las mismas en todos: no hay documentada ninguna diferencia entre ellos.
 */
export const STOPS: readonly Stop[] = [
  { id: 'olivar', skills: level('aprendiz'), places: { familia: 'olivar', mayores: 'olivar-vareo' } },
  { id: 'botica', skills: level('parroquiano', 'aprendiz'), places: { familia: 'bar', mayores: 'ayuntamiento-boda' } },
  { id: 'fragua', skills: level('parroquiano'), places: { familia: 'bar-quintos', mayores: 'bar-fiestas' } },
  { id: 'camposanto', skills: level('parroquiano'), places: { familia: 'ermita', mayores: 'campanario-nieve' } },
  { id: 'huerta', skills: level('maestro', 'parroquiano'), places: { familia: 'olivar-flor', mayores: 'campo-primavera' } },
  { id: 'queseria', skills: level('maestro'), places: { familia: 'ayuntamiento', mayores: 'ayuntamiento-navidad' } },
  { id: 'corral', skills: level('maestro'), places: { familia: 'campo', mayores: 'campo-siega' } },
  { id: 'dehesa', skills: level('experto', 'maestro'), places: { familia: 'boiga-pitarra', mayores: 'campanario' } },
  { id: 'monte', skills: level('experto'), places: { familia: 'ermita-romeria', mayores: 'ermita-calbotes' } },
  { id: 'colmenar', skills: level('experto', 'maestro', 'experto'), places: { familia: 'boiga-vendimia', mayores: 'campanario-sanjuan' } },
]
export const ROUTE: readonly ClanId[] = STOPS.map((s) => s.id)
export const stopOf = (id: ClanId): Stop => STOPS.find((s) => s.id === id)!

export const isWon = (tour: TourState, { village, table }: TourTable): boolean => (tour[village] ?? 0) > TABLES.indexOf(table)
export const isDone = (tour: TourState, id: ClanId): boolean => (tour[id] ?? 0) >= TABLES.length
export const doneStops = (tour: TourState): ClanId[] => ROUTE.filter((id) => isDone(tour, id))
/** El pueblo al que toca ir, o `null` al acabar la gira. */
export const nextStop = (tour: TourState): ClanId | null => ROUTE.find((id) => !isDone(tour, id)) ?? null
/** El que hay que completar antes, si falta alguno. A los ya completados se puede volver siempre. */
export function pendingBefore(tour: TourState, id: ClanId): ClanId | null {
  const next = nextStop(tour)
  return next === null || isDone(tour, id) || next === id ? null : ROUTE[ROUTE.indexOf(id) - 1]
}
/** Si se puede jugar: su pueblo está abierto y, para la de los mayores, se ha ganado la de la familia. */
export const canPlay = (tour: TourState, at: TourTable): boolean => !pendingBefore(tour, at.village) && (tour[at.village] ?? 0) >= TABLES.indexOf(at.table)
export const recordTour = (tour: TourState, at: TourTable, won: boolean): TourState => (won ? { ...tour, [at.village]: Math.max(tour[at.village] ?? 0, TABLES.indexOf(at.table) + 1) } : tour)

/** Los dos que esperan en la mesa de los mayores: la pareja que empezó la familia o, si falta uno, con el hijo que va primero. */
export const eldersOf = ({ tree }: Pick<Clan, 'tree'>): [CharacterId, CharacterId] => [tree.id, tree.with?.id ?? tree.children![0].id]

/**
 * Quién se sienta: dos del pueblo, en los asientos de los rivales, y tu compañero. En la mesa de la familia salen antes
 * quienes aún no conoces. Te acompaña tu pareja de siempre o, si no la hay o juega en contra, un conocido de otro pueblo.
 */
export function seatTour({ village, table }: TourTable, best: LeagueId, random: Random, { partner, dossier = {} }: { partner?: CharacterId; dossier?: DossierState } = {}): [CharacterId, CharacterId, CharacterId] {
  const clan = CLANS.find((c) => c.id === village)!, elders = eldersOf(clan)
  const young = shuffle(membersOf(clan).filter((id) => !elders.includes(id)), random).sort((a, b) => Number(hasMet(dossier, a)) - Number(hasMet(dossier, b)))
  const [right, left] = table === 'mayores' ? elders : young
  const friends = CHARACTERS.flatMap(({ id }) => (isUnlocked(id, best, dossier) && clanOf(id) !== clan ? [id] : []))
  return [right, partner && partner !== right && partner !== left ? partner : shuffle(friends, random)[0], left]
}
