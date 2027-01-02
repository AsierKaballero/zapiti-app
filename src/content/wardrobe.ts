/** Sitios de la ropa suelta, de dentro afuera y de arriba abajo. Cada uno es también un sitio de `PRIZES`. */
export const GARMENTS = ['hat', 'shirt', 'jacket', 'trousers', 'accessory', 'jewel'] as const
export type GarmentSlot = (typeof GARMENTS)[number]
export const isGarment = (slot: string): slot is GarmentSlot => (GARMENTS as readonly string[]).includes(slot)

/**
 * Lo que lleva puesto un personaje: un atuendo entero, prendas sueltas o las dos cosas. Una prenda suelta manda sobre la del atuendo en su
 * sitio, y lo que no se diga es lo del atuendo o, sin él, lo suyo.
 */
export type Outfit = { readonly [S in 'outfit' | GarmentSlot]?: string }
/** Para comparar y guardar: las mismas prendas dan siempre el mismo texto. */
export const outfitKey = (o: Outfit): string => (['outfit', ...GARMENTS] as const).flatMap((s) => (o[s] ? [`${s}-${o[s]}`] : [])).join(' ')

/** Lo que se guarda al ponerse algo. Un atuendo entero quita las prendas sueltas; una suelta se suma a lo que se lleve. */
export const putOn = <T extends object>(settings: T, slot: string, id: string | null): T => ({ ...settings, ...(slot === 'outfit' && Object.fromEntries(GARMENTS.map((g) => [g, null]))), [slot]: id })
