import * as T from 'three'
import type { GiftId } from '../../clans/clans'
import type { Place, PlaceId } from '../../content/places'
import { REGALOS } from '../regalos'
import { taller, type Escenario, type Luz, type Taller } from '../taller'
import { bar } from './bar'
import { boiga } from './boiga'
import { campanario } from './campanario'
import { campo } from './campo'
import { ermita } from './ermita'
import { olivar } from './olivar'

/** Un escenario es un grupo de objetos, su luz y su vida. Añadir otro no toca la mesa ni a los jugadores. */
const LUGARES: Record<PlaceId, (t: Taller) => Escenario & { noche?: () => void }> = { bar, olivar, boiga, campo, campanario, ermita }

const mezcla = (a: string, b: string, k: number) => `#${new T.Color(a).lerp(new T.Color(b), k).getHexString()}`
const atardecer = (l: Luz): Luz => ({
  cielo: mezcla(l.cielo, '#ffb9a0', .6), suelo: mezcla(l.suelo, '#7a5560', .45), h: l.h * .82, sol: '#ffb469', k: l.k * .92, pos: [-8, 4.6, 6],
  contra: '#ff9a5a', env: l.env, fondo: mezcla(l.fondo, '#f0a070', .7), niebla: mezcla(l.niebla, '#eda274', .7),
})

export function montaLugar({ id, dusk }: Place, regalos: readonly GiftId[] = []): Escenario {
  const t = taller(), e = LUGARES[id](t)
  for (const r of regalos) REGALOS[r]?.(t, id)
  if (!dusk) return e
  for (const m of t.cielos) m.color.set('#ffb98c')
  // Los suelos no reciben luz: se tiñen aparte.
  e.group.traverse((o) => { const m = (o as T.Mesh).material; if (m instanceof T.MeshBasicMaterial && m.map && !t.cielos.includes(m)) m.color.set('#f2b59a') })
  e.noche?.()
  return { ...e, luz: atardecer(e.luz) }
}
