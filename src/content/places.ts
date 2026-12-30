import type { LeagueId } from '../ranking/leagues'

/** Escenarios de la mesa. Se guardan en la partida: se pueden añadir, no renombrar. */
export const PLACE_IDS = ['bar', 'olivar', 'boiga', 'campo', 'campanario', 'ermita'] as const
export type PlaceId = (typeof PLACE_IDS)[number]

export interface Place {
  id: PlaceId
  /** Al atardecer cambia la luz: así un mismo sitio sirve a dos ligas. */
  dusk?: boolean
}

/** Dónde se juega en cada liga: cada ascenso de liga estrena escenario. */
const LEAGUE_PLACES: Record<LeagueId, Place> = {
  bronce: { id: 'bar' },
  plata: { id: 'olivar' },
  oro: { id: 'boiga' },
  diamante: { id: 'campanario' },
  bellota: { id: 'campo' },
  olivo: { id: 'olivar', dusk: true },
  castano: { id: 'ermita' },
  jalama: { id: 'ermita', dusk: true },
}

export const placeFor = (league: LeagueId): Place => LEAGUE_PLACES[league]

/** El elegido al empezar o, si no hay, el de la liga. Un escenario desconocido no impide seguir la partida. */
export const resolvePlace = (chosen: string | undefined, league: LeagueId): Place =>
  PLACE_IDS.some((id) => id === chosen) ? { id: chosen as PlaceId } : placeFor(league)
