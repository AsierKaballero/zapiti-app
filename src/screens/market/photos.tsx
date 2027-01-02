import type { StallId } from '../../content/market'

/** Fotos de la plaza y de cada puesto, hechas con la escena en 3D: `npm run mercado`. */
const PHOTOS = import.meta.glob<string>('../../ui/mercado/*.webp', { query: '?url', import: 'default', eager: true })
export const Photo = ({ of, lazy: late }: { of: StallId | 'plaza'; lazy?: boolean }) => <img className="market-photo" src={PHOTOS[`../../ui/mercado/${of}.webp`]} width="800" height="480" alt="" loading={late ? 'lazy' : undefined} />

export const isSunday = () => new Date().getDay() === 0
