import type { GarmentSlot } from '../content/wardrobe'

const FOTOS = import.meta.glob<string>('./prendas/*.webp', { query: '?url', import: 'default', eager: true })

/** Una prenda en un maniquí. Se rehacen con `npm run retratos -- prendas`. */
export const GarmentSample = ({ slot, id }: { slot: GarmentSlot; id: string }) => <img className="portrait" src={FOTOS[`./prendas/${slot}-${id}.webp`]} width="240" height="264" alt="" loading="lazy" />
