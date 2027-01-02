import type { TraitKind } from '../profile/traits'
import TIRAS from './rasgos/tiras.json'

const FOTOS = import.meta.glob<string>('./rasgos/*.webp', { query: '?url', import: 'default', eager: true })

/** Cómo queda una opción. Cada rasgo es una sola imagen con una casilla por opción; se rehacen con `npm run retratos -- rasgos`. */
export function TraitSample({ kind, id }: { kind: TraitKind; id: string }) {
  const ids: readonly string[] = (TIRAS as Partial<Record<TraitKind, readonly string[]>>)[kind] ?? [], i = ids.indexOf(id)
  if (i < 0) return null
  return <i className="cell" aria-hidden="true" style={{ backgroundImage: `url(${FOTOS[`./rasgos/${kind}.webp`]})`, backgroundSize: `${ids.length * 100}% 100%`, backgroundPosition: `${(i / Math.max(1, ids.length - 1)) * 100}% 0` }} />
}
