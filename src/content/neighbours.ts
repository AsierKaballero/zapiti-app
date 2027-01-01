import { shuffle, type Random } from '../engine'
import { LEAGUES, type LeagueId } from '../ranking/leagues'
import { CHARACTERS, type CharacterId } from './characters'

/** Liga en la que cada personaje se sienta a la mesa por primera vez. Las familias van de la más fácil de ganar a la más difícil. */
export const JOINS: Record<CharacterId, LeagueId> = {
  bernabe: 'bronce', vitoria: 'bronce', ovidio: 'bronce', remedios: 'bronce', fermin: 'bronce',
  nico: 'plata', zacarias: 'plata',
  saturnina: 'oro',
  evaristo: 'diamante', casilda: 'diamante',
  candela: 'bellota',
  eusebio: 'olivo',
}

const TOP: readonly CharacterId[] = ['evaristo', 'casilda', 'candela', 'eusebio']
/** Contra quién se juega en cada liga: los más fáciles se quedan atrás al subir. */
export const RIVALS: Record<LeagueId, readonly CharacterId[]> = {
  bronce: ['bernabe', 'vitoria', 'ovidio', 'remedios', 'fermin'],
  plata: ['remedios', 'fermin', 'nico', 'zacarias'],
  oro: ['nico', 'zacarias', 'saturnina'],
  diamante: ['zacarias', 'saturnina', 'evaristo', 'casilda'],
  bellota: ['saturnina', 'evaristo', 'casilda', 'candela'],
  olivo: TOP, castano: TOP, jalama: TOP,
}

const rank = (league: LeagueId) => LEAGUES.findIndex((l) => l.id === league)
/** Si ya se ha llegado a la liga en la que aparece. `best` es la más alta alcanzada: lo desbloqueado no se pierde al bajar. */
export const isUnlocked = (id: CharacterId, best: LeagueId): boolean => rank(JOINS[id]) <= rank(best)
export const joinedIn = (league: LeagueId): CharacterId[] => CHARACTERS.flatMap(({ id }) => (JOINS[id] === league ? [id] : []))
/** Quiénes se desbloquean al pasar de una liga a otra más alta. */
export const newcomers = (from: LeagueId, to: LeagueId): CharacterId[] => CHARACTERS.flatMap(({ id }) => (isUnlocked(id, to) && !isUnlocked(id, from) ? [id] : []))

/**
 * Quién se sienta: rival de la derecha, compañero y rival de la izquierda. Los rivales son los de `league` o,
 * sin liga, cualquiera de los desbloqueados. El compañero puede ser cualquier conocido.
 */
export function seatCast(league: LeagueId | null, best: LeagueId, random: Random): [CharacterId, CharacterId, CharacterId] {
  const known = CHARACTERS.flatMap(({ id }) => (isUnlocked(id, best) ? [id] : []))
  const [right, left] = shuffle(league ? RIVALS[league] : known, random)
  const [partner] = shuffle(known.filter((id) => id !== right && id !== left), random)
  return [right, partner, left]
}
