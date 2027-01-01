import type { GiftId } from '../../clans/clans'
import type { PrizeIds } from '../../content/prizes'
import { placeOf, type PlaceId, type Variant } from '../../content/places'
import { aOtraHora, HORAS, type Hora } from '../adornos'
import { CELEBRACIONES } from '../celebraciones'
import { REGALOS } from '../regalos'
import { taller, type Escenario, type Taller } from '../taller'
import { ayuntamiento } from './ayuntamiento'
import { bar } from './bar'
import { boiga } from './boiga'
import { campanario } from './campanario'
import { campo } from './campo'
import { ermita } from './ermita'
import { olivar } from './olivar'
import { plazaFiestas, plazaQuintos } from './plaza'

/** Un escenario es un grupo de objetos, su luz y su vida; cada variante cambia las tres cosas. Añadir otro no toca la mesa ni a los jugadores. */
const LUGARES: Record<PlaceId, (t: Taller, v: Variant) => Escenario> = {
  bar: (t, v) => (v === 'bar-fiestas' ? plazaFiestas : v === 'bar-quintos' ? plazaQuintos : bar)(t),
  olivar, boiga, campo, campanario, ermita, ayuntamiento,
}

/** Regalos que, además de sus objetos, cambian la hora de una variante. */
const HORA_DE: Partial<Record<GiftId, { en: Variant; hora: Hora }>> = { luna: { en: 'ermita', hora: HORAS.noche } }

export function montaLugar(place: Variant, regalos: readonly GiftId[] = [], celebracion: PrizeIds['celebration'] = 'aplauso'): Escenario {
  const t = taller(), e = LUGARES[placeOf(place)](t, place)
  for (const r of regalos) REGALOS[r]?.(t, place)
  CELEBRACIONES[celebracion]?.(t)
  const cambio = regalos.map((r) => HORA_DE[r]).find((h) => h?.en === place)
  return cambio ? aOtraHora(e, t, cambio.hora) : e
}
