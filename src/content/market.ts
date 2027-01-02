import type { LeagueId } from '../ranking/leagues'
import type { CharacterId } from './characters'
import type { PrizeIds, Slot } from './prizes'

/** Lo que se vende: el premio, por su sitio y su nombre, y cuántas pirritas vale. Con `league`, el puesto lo saca al llegar a esa liga. */
export interface Good { slot: Slot; id: string; price: number; league?: LeagueId }
export type GoodId = `${Slot}/${string}`
export interface Stall { /** Quién atiende. */ keeper: CharacterId; goods: readonly Good[] }

const sell = <S extends Slot>(slot: S, price: number, rows: readonly (PrizeIds[S] | readonly [PrizeIds[S], LeagueId, number?])[]): Good[] =>
  rows.map((r) => (typeof r === 'string' ? { slot, id: r, price } : { slot, id: r[0], price: r[2] ?? price, league: r[1] }))

/**
 * El mercado del domingo: cada puesto, con su vendedor y su género. Añadir un artículo pide una fila aquí, la suya en `prizes.ts` con
 * `goal: sale('…')`, y su nombre en cada idioma. Lo que se vende solo cambia el aspecto y no se consigue de otra manera.
 */
export const STALLS = {
  ropa: { keeper: 'hugo', goods: sell('outfit', 450, ['domingo', ['tamborilero', 'plata'], ['herrero', 'oro'], ['colmenero', 'diamante']]) },
  forja: { keeper: 'zacarias', goods: sell('emblem', 60, ['olivo', 'bellota', 'jara', 'trucha', 'abeja', 'herradura', 'uva', 'molino', ['perrita', 'plata', 90], ['estrella', 'diamante', 120]]) },
  marcos: { keeper: 'martin', goods: sell('frame', 120, ['olivo', 'encaje', ['forja', 'plata'], ['claveles', 'oro']]) },
  mesa: { keeper: 'saturnina', goods: [...sell('felt', 200, ['toldo', ['mimbre', 'plata']]), ...sell('back', 150, ['claveles', ['trucha', 'plata']]), ...sell('chinos', 150, ['granito', ['cera', 'oro']])] },
} satisfies Record<string, Stall>
export type StallId = keyof typeof STALLS
export const STALL_IDS = Object.keys(STALLS) as StallId[]

export const goodIdOf = ({ slot, id }: Pick<Good, 'slot' | 'id'>): GoodId => `${slot}/${id}`
const ALL = new Map<string, { good: Good; stall: StallId }>(STALL_IDS.flatMap((stall) => STALLS[stall].goods.map((good) => [goodIdOf(good), { good, stall }] as const)))
export const GOOD_IDS = [...ALL.keys()] as GoodId[]
/** El artículo y su puesto; `undefined` si ya no está a la venta. */
export const findGood = (id: string | null) => (id === null ? undefined : ALL.get(id))
