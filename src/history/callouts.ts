import type { SeenSena } from '../ai'
import { isHonest, partnerOf, type Seat } from '../engine'
import type { HandLog } from './log'

/** En qué quedó lo que tu compañero creyó ver: el rival la llevaba, le leyó mal o le vio bien y era mentira. */
export type Verdict = 'acierto' | 'confusion' | 'engano'
export interface Callout { about: SeenSena; verdict: Verdict }

/** Las señas que contó el compañero de `me` en una mano acabada, con las cartas ya a la vista. */
export function calloutsOf({ cards, events }: HandLog, me: Seat): Callout[] {
  const mate = partnerOf(me, cards.length)
  return events.flatMap((event, at): Callout[] => {
    if (event.type !== 'aviso' || event.seat !== mate) return []
    const { from, sena } = event.about
    const signed = events.slice(0, at).some((e) => e.type === 'sena' && e.seat === from && e.sena === sena)
    return [{ about: event.about, verdict: isHonest(sena, cards[from]) ? 'acierto' : signed ? 'engano' : 'confusion' }]
  })
}

/** La que más enseña sobre él: antes un fallo dicho con seguridad que un acierto. */
export function tellingCallout(all: readonly Callout[]): Callout | null {
  const weight = ({ about, verdict }: Callout) => (about.sure === 'quiza' ? 0 : verdict === 'acierto' ? 1 : 2)
  return all.toSorted((a, b) => weight(b) - weight(a))[0] ?? null
}
