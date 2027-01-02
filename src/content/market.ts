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
  sombreros: { keeper: 'leonor', goods: sell('hat', 60, ['boina', 'visera', 'canotier', 'lana', 'margaritas', ['clavel', 'plata'], ['pamela', 'plata'], ['fragua', 'oro'], ['velo', 'diamante', 90]]) },
  ropa: { keeper: 'hugo', goods: [...sell('shirt', 50, ['blanca', 'cuadros', 'rayas', 'lunares', ['vaquera', 'plata'], ['jersey', 'oro']]), ...sell('jacket', 90, ['pana', 'rebeca', 'mandil', ['domingo', 'plata'], ['plata', 'oro'], ['manton', 'diamante', 120]])] },
  forja: { keeper: 'zacarias', goods: [...sell('jewel', 45, ['aros', 'coral', 'broche', ['bellota', 'plata'], ['filigrana', 'diamante', 70]]), ...sell('emblem', 60, ['olivo', 'bellota', 'jara', 'trucha', 'abeja', 'herradura', 'uva', 'molino', ['perrita', 'plata', 90], ['estrella', 'diamante', 120]])] },
  marcos: { keeper: 'martin', goods: sell('frame', 120, ['olivo', 'encaje', ['forja', 'plata'], ['claveles', 'oro']]) },
  mesa: { keeper: 'saturnina', goods: [...sell('felt', 200, ['toldo', ['mimbre', 'plata']]), ...sell('back', 150, ['claveles', ['trucha', 'plata']]), ...sell('chinos', 150, ['granito', ['cera', 'oro']])] },
  percha: { keeper: 'rocio', goods: [...sell('trousers', 60, ['vaquero', 'vestir', 'refajo', ['bombacho', 'plata'], ['volantes', 'oro']]), ...sell('accessory', 40, ['panuelo', 'pajarita', 'corbata', 'bufanda', ['zurron', 'plata'], ['tamboril', 'oro', 50]])] },
} satisfies Record<string, Stall>
export type StallId = keyof typeof STALLS
export const STALL_IDS = Object.keys(STALLS) as StallId[]

export const goodIdOf = ({ slot, id }: Pick<Good, 'slot' | 'id'>): GoodId => `${slot}/${id}`
const ALL = new Map<string, { good: Good; stall: StallId }>(STALL_IDS.flatMap((stall) => STALLS[stall].goods.map((good) => [goodIdOf(good), { good, stall }] as const)))
export const GOOD_IDS = [...ALL.keys()] as GoodId[]
/** El artículo y su puesto; `undefined` si ya no está a la venta. */
export const findGood = (id: string | null) => (id === null ? undefined : ALL.get(id))

/** Lo que trae cada atuendo que se vendió entero: quien lo compró tiene también sus prendas. */
const INCLUDED: Readonly<Record<string, readonly GoodId[]>> = {
  'outfit/domingo': ['hat/canotier', 'shirt/blanca', 'jacket/domingo', 'accessory/pajarita'],
  'outfit/tamborilero': ['hat/clavel', 'jacket/plata', 'accessory/tamboril'],
  'outfit/herrero': ['hat/fragua', 'jacket/mandil'],
  'outfit/colmenero': ['hat/velo'],
}
/** Si con lo comprado se tiene un artículo, suelto o dentro de otro. */
export const comesWith = (bought: Readonly<Record<string, number>>, id: string): boolean => Object.hasOwn(bought, id) || Object.entries(INCLUDED).some(([whole, parts]) => Object.hasOwn(bought, whole) && parts.includes(id as GoodId))
