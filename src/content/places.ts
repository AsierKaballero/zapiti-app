import type { LeagueId } from '../ranking/leagues'

/** Escenarios de la mesa. Se guardan en la partida: se pueden añadir, no renombrar. */
export const PLACE_IDS = ['bar', 'olivar', 'boiga', 'campo', 'campanario', 'ermita'] as const
export type PlaceId = (typeof PLACE_IDS)[number]

export interface Place {
  id: PlaceId
  /** Al atardecer cambia la luz: así un mismo sitio sirve a dos ligas. */
  dusk?: boolean
}

/** Sitios al aire libre, que tienen dos variantes: de día y al atardecer. */
const DUSK = ['olivar', 'campo', 'campanario', 'ermita'] as const satisfies readonly PlaceId[]
/** Un escenario con su luz, como se guarda en la partida y en la cuenta de victorias. */
export type Variant = PlaceId | `${(typeof DUSK)[number]}-tarde`
const placeOfVariant = (v: Variant): Place => (v.endsWith('-tarde') ? { id: v.slice(0, -6) as PlaceId, dusk: true } : { id: v as PlaceId })
export const variantsOf = (id: PlaceId): Variant[] => { const dusk = DUSK.find((d) => d === id); return dusk ? [id, `${dusk}-tarde`] : [id] }
export const variantOf = ({ id, dusk }: Place): Variant => variantsOf(id)[dusk ? 1 : 0] ?? id
export const VARIANTS: readonly Variant[] = PLACE_IDS.flatMap(variantsOf)
/** Victorias en cada variante. */
export type PlaceWins = Partial<Record<Variant, number>>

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
  VARIANTS.some((v) => v === chosen) ? placeOfVariant(chosen as Variant) : placeFor(league)
