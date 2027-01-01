import type { CharacterSpec } from '../content/characters'
import type { GestureId } from '../engine'

const FOTOS = import.meta.glob<string>('./retratos/*.webp', { query: '?url', import: 'default', eager: true })
export const fotoDe = (id: string, gesture: GestureId | null) => FOTOS[`./retratos/${id}-${gesture ?? 'neutro'}.webp`]

/** Foto fija del personaje en 3D, para no cargar la escena fuera de la mesa. Se rehacen con `npm run retratos`. */
export function Retrato({ who, gesture = null, label, src }: { who: CharacterSpec; gesture?: GestureId | null; label?: string; src?: string }) {
  return <img className="portrait" src={src ?? fotoDe(who.id, gesture)} width="320" height="352" alt={label ?? who.name} />
}
