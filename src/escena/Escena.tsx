import type { Back, Felt, PrizeIds } from '../content/prizes'
import { useEffect, useRef } from 'react'
import type { Gift } from '../clans/clans'
import type { Variant } from '../content/places'
import { senaById, strength, type CardId, type Seat } from '../engine'
import type { FamilyId, TellId } from '../content/styles'
import { brilliant, finale, tension, type TableSnapshot } from '../table'
import { Mesa, type EstadoMesa, type Propio } from './mesa'

type Reparto = readonly { id: string; tell: TellId; humor: FamilyId }[]

const NADA: EstadoMesa['convites'] = []

function estado({ view, watched, gaze, shownRound, bubbles, treats }: TableSnapshot, cast: Reparto): EstadoMesa {
  const { plays, winner } = shownRound
  return {
    mira: gaze, gesto: watched?.sena ? senaById(watched.sena).gestureId : null, miraA: watched?.lookingAt ?? null,
    cuantas: view.cardCounts, ronda: plays, gana: plays.length ? plays.reduce((a, b) => (strength(b.card) > strength(a.card) ? b : a)).card : null,
    ganador: winner === 0 || winner === 1 ? winner : null, hablan: bubbles.map((b) => b.seat),
    delata: watched?.tell && !watched.sena ? cast[watched.seat - 1].tell : null, asiente: !!watched?.nod,
    tension: tension(view), brilla: brilliant(shownRound), final: finale(view), mano: view.handNumber,
    expresan: bubbles.flatMap((b) => ('express' in b ? [{ id: b.id, seat: b.seat, que: b.express }] : [])), convites: view.phase.startsWith('fin') ? NADA : treats,
  }
}

/** La mesa en 3D. Se descarga aparte: el resto de la app no carga three.js. */
export default function Escena({ snap, cast, propio = null, presenta = false, place, felt, back, sierra, gifts, celebration, paused, onHit, onReady, onFail }: { snap: TableSnapshot; cast: Reparto; /** Tu personaje, si se sienta contigo. */ propio?: Propio | null; /** Empezar enseñándolo de frente. */ presenta?: boolean; place: Variant; felt: Felt; back: Back; sierra: readonly CardId[]; gifts: readonly Gift[]; celebration: PrizeIds['celebration']; paused: boolean; onHit: (power: number, seat: Seat) => void; onReady: () => void; onFail: () => void }) {
  const ancla = useRef<HTMLSpanElement>(null)
  const mesa = useRef<Mesa | null>(null)
  const abre = useRef(presenta)
  const ultimo = useRef({ snap, cast })
  const avisa = useRef({ onHit, onReady, onFail })
  /** La mesa se vuelve a montar solo si cambia quién se sienta. */
  const sentados = useRef(cast)
  const ids = cast.map((c) => c.id).join()

  useEffect(() => { ultimo.current = { snap, cast }; sentados.current = cast; mesa.current?.pon(estado(snap, cast)) }, [snap, cast])
  useEffect(() => { mesa.current?.detente(paused) }, [paused])
  useEffect(() => {
    const host = ancla.current!.parentElement!
    // Un lienzo nuevo cada vez: el contexto gráfico de uno ya cerrado no se puede reutilizar.
    const c = document.createElement('canvas')
    c.className = 'escena'; host.prepend(c)
    let m: Mesa | null = null
    let vivo = true
    const falla = (e: unknown) => { if (vivo) { console.warn('Mesa plana:', e); avisa.current.onFail() } }
    c.addEventListener('webglcontextlost', falla)
    try {
      m = new Mesa(host, c)
      const nueva = m
      nueva.carga(sentados.current, place, felt, back, sierra, gifts, celebration, propio, abre.current).then(() => {
        if (!vivo) return
        mesa.current = nueva
        nueva.alGolpear = (fuerza, seat) => avisa.current.onHit(fuerza, seat)
        Object.assign(window, { zapitiMesa: nueva })
        nueva.pon(estado(ultimo.current.snap, ultimo.current.cast)); nueva.arranca(); avisa.current.onReady(); abre.current = false
      }).catch(falla)
    } catch (e) { falla(e) }
    return () => { vivo = false; mesa.current = null; m?.destruye(); c.remove() }
  }, [ids, place, felt, back, sierra, gifts, celebration, propio])
  return <span ref={ancla} hidden />
}
