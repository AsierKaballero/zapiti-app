import { sameSkill, type TableSkills } from '../ai'

/** De menor a mayor. Los identificadores se guardan en el dispositivo: se pueden añadir ligas, no renombrarlas. */
export type LeagueId = 'bronce' | 'plata' | 'oro' | 'diamante' | 'bellota' | 'olivo' | 'castano' | 'jalama'

/** Puntos con los que se entra en cada división, de la más baja (III) a la más alta (I). Un solo valor: liga sin divisiones. */
export const LEAGUES: readonly { id: LeagueId; from: readonly number[] }[] = [
  { id: 'bronce', from: [0, 850, 900] },
  { id: 'plata', from: [950, 1025, 1100] },
  { id: 'oro', from: [1175, 1250, 1325] },
  { id: 'diamante', from: [1400, 1475, 1550] },
  { id: 'bellota', from: [1625] },
  { id: 'olivo', from: [1700] },
  { id: 'castano', from: [1775] },
  { id: 'jalama', from: [1850] },
]

export interface Tier {
  /** Por ejemplo `bronce-3` o `bellota`. */
  id: string
  league: LeagueId
  /** 3, 2 o 1; `null` en las ligas sin divisiones. */
  division: number | null
  from: number
}

/** Todos los escalones, en orden de ascenso. */
export const TIERS: readonly Tier[] = LEAGUES.flatMap(({ id, from }) => from.map((points, i) => {
  const division = from.length > 1 ? from.length - i : null
  return { id: division ? `${id}-${division}` : id, league: id, division, from: points }
}))

/** Mesa de cada liga (rival, compañero, rival). Vale desde ese escalón hasta el siguiente de la lista. */
const TABLES: readonly [from: string, skills: TableSkills][] = [
  ['bronce-3', sameSkill('aprendiz')],
  ['bronce-1', ['parroquiano', 'aprendiz', 'aprendiz']],
  ['plata-3', sameSkill('parroquiano')],
  ['oro-3', ['maestro', 'parroquiano', 'parroquiano']],
  ['diamante-3', sameSkill('maestro')],
  ['diamante-1', ['experto', 'maestro', 'maestro']],
  ['olivo', sameSkill('experto')],
  ['castano', ['experto', 'maestro', 'experto']],
]

const indexOf = (id: string) => TIERS.findIndex((t) => t.id === id)

/** Escalón que corresponde a unos puntos, sin tener en cuenta el margen. */
export const tierAt = (rating: number): Tier => TIERS.findLast((t) => t.from <= rating) ?? TIERS[0]

/** Escalón guardado. Si no existe en esta versión, el que toca por puntos. */
export const tierOf = ({ rating, tier }: { rating: number; tier: string }): Tier => TIERS[indexOf(tier)] ?? tierAt(rating)

export const nextTier = (tier: Tier): Tier | null => TIERS[indexOf(tier.id) + 1] ?? null

/** Si `best`, la liga más alta alcanzada, llega hasta `league`. */
export const hasReached = (league: LeagueId, best: LeagueId): boolean => LEAGUES.findIndex((l) => l.id === league) <= LEAGUES.findIndex((l) => l.id === best)

/** Más de 0 si `a` está por encima de `b`. */
export const compareTiers = (a: Tier, b: Tier): number => indexOf(a.id) - indexOf(b.id)

/** Se sube al llegar a los puntos; solo se baja al quedar `margin` por debajo, para no rebotar en la frontera. */
export function moveTier(current: Tier, rating: number, margin: number): Tier {
  const earned = tierAt(rating)
  if (compareTiers(earned, current) >= 0) return earned
  const kept = tierAt(rating + margin)
  return compareTiers(kept, current) < 0 ? kept : current
}

/** Con quién se juega en un escalón: cuanto más alto, mejores rivales. */
export const skillsFor = (tier: Tier): TableSkills => TABLES.findLast(([from]) => indexOf(from) <= indexOf(tier.id))![1]

/** Avance dentro del escalón, de 0 a 1. */
export function tierProgress(tier: Tier, rating: number, start: number): number {
  const next = nextTier(tier)
  if (!next) return 1
  // El primer escalón empieza en 0 puntos, pero nadie sale de ahí: se mide desde los puntos iniciales.
  const from = Math.max(tier.from, Math.min(start, next.from - 1))
  return Math.min(1, Math.max(0, (rating - from) / (next.from - from)))
}
