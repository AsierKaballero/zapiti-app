import { useEffect, useRef } from 'react'
import type { Place } from '../content/places'
import { senaById, strength } from '../engine'
import type { TableSnapshot } from '../table'
import { Mesa, type EstadoMesa } from './mesa'

function estado({ view, watched, gaze, shownRound, bubbles }: TableSnapshot): EstadoMesa {
  const { plays, winner } = shownRound
  return {
    mira: gaze, gesto: watched?.sena ? senaById(watched.sena).gestureId : null, miraA: watched?.lookingAt ?? null,
    cuantas: view.cardCounts, ronda: plays, gana: plays.length ? plays.reduce((a, b) => (strength(b.card) > strength(a.card) ? b : a)).card : null,
    ganador: winner === 0 || winner === 1 ? winner : null, hablan: bubbles.map((b) => b.seat),
  }
}

/** La mesa en 3D. Se descarga aparte: el resto de la app no carga three.js. */
export default function Escena({ snap, cast, place, paused, onReady, onFail }: { snap: TableSnapshot; cast: readonly { id: string }[]; place: Place; paused: boolean; onReady: () => void; onFail: () => void }) {
  const ancla = useRef<HTMLSpanElement>(null)
  const mesa = useRef<Mesa | null>(null)
  const ultimo = useRef(snap)
  const avisa = useRef({ onReady, onFail })
  const ids = cast.map((c) => c.id).join()

  useEffect(() => { ultimo.current = snap; mesa.current?.pon(estado(snap)) }, [snap])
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
      nueva.carga(ids.split(','), { id: place.id, dusk: place.dusk }).then(() => {
        if (!vivo) return
        mesa.current = nueva
        Object.assign(window, { zapitiMesa: nueva })
        nueva.pon(estado(ultimo.current)); nueva.arranca(); avisa.current.onReady()
      }).catch(falla)
    } catch (e) { falla(e) }
    return () => { vivo = false; mesa.current = null; m?.destruye(); c.remove() }
  }, [ids, place.id, place.dusk])
  return <span ref={ancla} hidden />
}
