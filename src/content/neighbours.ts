import { knows, type DossierState } from '../achievements/dossier'
import { shuffle, type Random } from '../engine'
import { hasReached, type LeagueId } from '../ranking/leagues'
import { CHARACTERS, type CharacterId } from './characters'

/** Liga en la que cada personaje se sienta a la mesa por primera vez. Las familias van de la más fácil de ganar a la más difícil. */
export const JOINS: Record<CharacterId, LeagueId> = {
  bernabe: 'bronce', vitoria: 'bronce', ovidio: 'bronce', remedios: 'bronce', fermin: 'bronce', amparo: 'bronce', julian: 'bronce',
  nico: 'plata', marina: 'plata', mateo: 'plata', zacarias: 'plata', ines: 'plata', tome: 'plata', aurelia: 'plata', celso: 'plata',
  saturnina: 'oro', justa: 'oro', damian: 'oro', rocio: 'oro', hipolito: 'oro', blanca: 'oro', simon: 'oro', pilar: 'oro', quica: 'oro',
  evaristo: 'diamante', casilda: 'diamante', fulgencio: 'diamante', adela: 'diamante', petra: 'diamante', gervasio: 'diamante', ramiro: 'diamante',
  candela: 'bellota', leonor: 'bellota', alvaro: 'bellota', gabriel: 'bellota', jimena: 'bellota',
  eusebio: 'olivo', diego: 'olivo', hugo: 'olivo', elvira: 'olivo',
  meliton: 'castano', basilisa: 'castano', lorenzo: 'castano', bruno: 'castano', ramona: 'castano', silvestre: 'castano', engracia: 'castano', librado: 'castano',
  vera: 'jalama', martin: 'jalama', severo: 'jalama', telmo: 'jalama', agueda: 'jalama',
}

/** Contra quién se juega en cada liga: los más fáciles se quedan atrás al subir. */
export const RIVALS: Record<LeagueId, readonly CharacterId[]> = {
  bronce: ['bernabe', 'vitoria', 'amparo', 'julian', 'ovidio', 'remedios', 'fermin'],
  plata: ['ines', 'tome', 'aurelia', 'celso', 'remedios', 'fermin', 'marina', 'mateo', 'nico', 'zacarias'],
  oro: ['justa', 'nico', 'zacarias', 'saturnina', 'damian', 'rocio', 'hipolito', 'blanca', 'simon', 'pilar', 'quica'],
  diamante: ['zacarias', 'saturnina', 'fulgencio', 'evaristo', 'casilda', 'adela', 'pilar', 'quica', 'petra', 'gervasio', 'ramiro'],
  bellota: ['evaristo', 'casilda', 'adela', 'leonor', 'alvaro', 'gabriel', 'jimena', 'candela'],
  olivo: ['leonor', 'alvaro', 'gabriel', 'jimena', 'diego', 'hugo', 'candela', 'eusebio', 'elvira'],
  castano: ['diego', 'hugo', 'meliton', 'candela', 'eusebio', 'elvira', 'basilisa', 'lorenzo', 'bruno', 'ramona', 'silvestre', 'engracia', 'librado'],
  jalama: ['meliton', 'eusebio', 'basilisa', 'lorenzo', 'bruno', 'ramona', 'silvestre', 'vera', 'martin', 'engracia', 'librado', 'severo', 'telmo', 'agueda'],
}

/**
 * Si ya se ha llegado a la liga en la que aparece o, según `dossier`, se ha jugado en su contra antes, como en la gira.
 * `best` es la más alta alcanzada: lo desbloqueado no se pierde al bajar.
 */
export const isUnlocked = (id: CharacterId, best: LeagueId, dossier: DossierState = {}): boolean => hasReached(JOINS[id], best) || knows(dossier, id, 'estilo')
export const joinedIn = (league: LeagueId): CharacterId[] => CHARACTERS.flatMap(({ id }) => (JOINS[id] === league ? [id] : []))
/** Quiénes se desbloquean al pasar de una liga a otra más alta. */
export const newcomers = (from: LeagueId, to: LeagueId): CharacterId[] => CHARACTERS.flatMap(({ id }) => (isUnlocked(id, to) && !isUnlocked(id, from) ? [id] : []))

/**
 * Quién se sienta: rival de la derecha, compañero y rival de la izquierda. Los rivales son los de `league` o,
 * sin liga, cualquiera de los desbloqueados. El compañero es el elegido (`partner`) o cualquier conocido. A la derecha se sienta
 * el invitado (`guest`) o, si no lo hay, alguien a quien aún no te hayas enfrentado mientras quede.
 */
export function seatCast(league: LeagueId | null, best: LeagueId, random: Random, { guest, partner, dossier, isNew = () => false }: { guest?: CharacterId; partner?: CharacterId; dossier?: DossierState; isNew?: (id: CharacterId) => boolean } = {}): [CharacterId, CharacterId, CharacterId] {
  const known = CHARACTERS.flatMap(({ id }) => (isUnlocked(id, best, dossier) ? [id] : []))
  // Quien viene invitado como rival no puede ser también la pareja.
  const mate = partner && partner !== guest && known.includes(partner) ? partner : undefined
  const pool = shuffle(league ? RIVALS[league] : known, random).filter((id) => id !== mate)
  const right = guest && known.includes(guest) ? guest : pool.find(isNew) ?? pool[0], left = pool.find((id) => id !== right)!
  return [right, mate ?? shuffle(known.filter((id) => id !== right && id !== left), random)[0], left]
}
