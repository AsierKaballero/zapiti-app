import { hasReached, LEAGUES, type LeagueId } from '../ranking/leagues'

/**
 * Escenarios de la mesa y sus tres variantes: en cada una cambian el entorno y la gente. La primera es la de siempre y
 * se llama como el sitio. Se guardan en la partida y en la cuenta de victorias: se pueden añadir, no renombrar.
 */
const PLACES = {
  bar: ['bar', 'bar-fiestas', 'bar-quintos'],
  olivar: ['olivar', 'olivar-flor', 'olivar-vareo'],
  boiga: ['boiga', 'boiga-vendimia', 'boiga-pitarra'],
  campo: ['campo', 'campo-primavera', 'campo-siega'],
  campanario: ['campanario', 'campanario-nieve', 'campanario-sanjuan'],
  ermita: ['ermita', 'ermita-romeria', 'ermita-calbotes'],
  ayuntamiento: ['ayuntamiento', 'ayuntamiento-boda', 'ayuntamiento-navidad'],
} as const

export type PlaceId = keyof typeof PLACES
export type Variant = (typeof PLACES)[PlaceId][number]
export const PLACE_IDS = Object.keys(PLACES) as readonly PlaceId[]
export const variantsOf = (id: PlaceId): readonly Variant[] => PLACES[id]
export const VARIANTS: readonly Variant[] = PLACE_IDS.flatMap(variantsOf)
export const placeOf = (variant: Variant): PlaceId => variant.split('-')[0] as PlaceId

/** Victorias en cada variante. */
export type PlaceWins = Partial<Record<Variant, number>>

/** Hasta enero de 2027 cuatro sitios tenían una variante al atardecer. Lo jugado en ella pasa a la que más se le parece. */
const LEGACY: Readonly<Record<string, Variant>> = { 'olivar-tarde': 'olivar-vareo', 'campo-tarde': 'campo-siega', 'campanario-tarde': 'campanario-sanjuan', 'ermita-tarde': 'ermita-romeria' }
const known = (id: string | undefined): Variant | undefined => VARIANTS.find((v) => v === id) ?? (id ? LEGACY[id] : undefined)
/** Lo que no se reconoce se conserva: puede ser de una versión más nueva. */
export const completeWins = (saved: Readonly<Record<string, number>>): PlaceWins =>
  Object.entries(saved).reduce<PlaceWins>((wins, [id, n]) => { const v = known(id) ?? (id as Variant); return { ...wins, [v]: (wins[v] ?? 0) + n } }, {})

/** Dónde se juega en cada liga: cada ascenso de liga estrena escenario. */
const LEAGUE_PLACES: Record<LeagueId, Variant> = {
  bronce: 'bar',
  plata: 'olivar',
  oro: 'boiga',
  diamante: 'campanario',
  bellota: 'campo',
  olivo: 'olivar-vareo',
  castano: 'ermita-calbotes',
  jalama: 'ayuntamiento',
}

export const placeFor = (league: LeagueId): Variant => LEAGUE_PLACES[league]

/** El elegido al empezar o, si no hay, el de la liga. Un escenario desconocido no impide seguir la partida. */
export const resolvePlace = (chosen: string | undefined, league: LeagueId): Variant => known(chosen) ?? placeFor(league)

/** Victorias en un sitio que abren cada una de sus variantes. La primera viene con el sitio. */
const OPENS_AT = [0, 2, 5] as const

/** De qué depende lo que se puede elegir. `testing`: el modo de prueba lo abre todo. */
export interface Access { best: LeagueId; wins: PlaceWins; testing: boolean }

/** Primera liga que se juega en cada sitio: al llegar a ella se abre. */
export const leagueOf = (id: PlaceId): LeagueId => LEAGUES.find((l) => placeOf(placeFor(l.id)) === id)!.id
const winsIn = (id: PlaceId, wins: PlaceWins) => variantsOf(id).reduce((n, v) => n + (wins[v] ?? 0), 0)

/** Los sitios en el orden en que se abren. */
export const PLACES_BY_LEAGUE: readonly PlaceId[] = [...new Set(LEAGUES.map((l) => placeOf(placeFor(l.id))))]

/** Se abre al llegar a su liga. Donde ya se ha ganado no se cierra. */
export const isPlaceOpen = (id: PlaceId, { best, wins, testing }: Access): boolean => testing || hasReached(leagueOf(id), best) || winsIn(id, wins) > 0

/** Victorias que faltan en un sitio abierto para una de sus variantes: 0 si ya se puede elegir. */
export function winsToOpen(variant: Variant, { best, wins, testing }: Access): number {
  const id = placeOf(variant)
  if (testing || wins[variant] || LEAGUES.some((l) => placeFor(l.id) === variant && hasReached(l.id, best))) return 0
  return Math.max(0, OPENS_AT[variantsOf(id).indexOf(variant)] - winsIn(id, wins))
}
export const openVariants = (access: Access): Variant[] => VARIANTS.filter((v) => isPlaceOpen(placeOf(v), access) && !winsToOpen(v, access))
