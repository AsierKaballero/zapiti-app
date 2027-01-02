import { useEffect, useRef } from 'react'
import { goodIdOf, type Good, type StallId } from '../content/market'
import { Paseo, type Paseante, type Tocado } from './paseo'
import type { Tipo } from './vecino'

/** El mercado en 3D. Se descarga aparte, como la mesa. Coloca lo que lleve `data-ancla` dentro del mismo contenedor. */
export default function PlazaViva({ who, stall, good, onPlaza, onTouch, onChat, onPass, onReady, onFail }: { who: Paseante; stall: StallId | null; good: Good | null; onPlaza: (p: Paseo | null) => void; onTouch: (t: Tocado) => void; onChat: (i: number, kind: Tipo) => void; onPass: (d: 1 | -1) => void; onReady: () => void; onFail: () => void }) {
  const ancla = useRef<HTMLSpanElement>(null), paseo = useRef<Paseo | null>(null), ahora = useRef({ stall, good }), avisa = useRef({ who, onPlaza, onTouch, onChat, onPass, onReady, onFail })
  useEffect(() => { avisa.current = { who, onPlaza, onTouch, onChat, onPass, onReady, onFail } })
  useEffect(() => { if (paseo.current) paseo.current.quien = who }, [who])
  useEffect(() => { ahora.current = { stall, good }; paseo.current?.ve(stall); void paseo.current?.coge(good && goodIdOf(good)).catch(() => avisa.current.onFail()) }, [stall, good])
  useEffect(() => {
    const host = ancla.current!.parentElement!, c = document.createElement('canvas'); c.className = 'escena'; host.prepend(c)
    let p: Paseo | null = null, vivo = true
    const falla = (e: unknown) => { if (vivo) { console.warn('Mercado en lista:', e); avisa.current.onFail() } }
    c.addEventListener('webglcontextlost', falla)
    try {
      const nuevo = p = new Paseo(host, c)
      nuevo.ve(ahora.current.stall)
      nuevo.carga(avisa.current.who, new Date()).then(() => {
        if (!vivo) return
        paseo.current = nuevo; nuevo.quien = avisa.current.who; nuevo.alTocar = (q) => avisa.current.onTouch(q); nuevo.alCharlar = (i, k) => avisa.current.onChat(i, k); nuevo.alPasar = (d) => avisa.current.onPass(d)
        Object.assign(window, { zapitiPaseo: nuevo })
        const { stall: s, good: g } = ahora.current; nuevo.ve(s); void nuevo.coge(g && goodIdOf(g)); nuevo.arranca(); avisa.current.onPlaza(nuevo); avisa.current.onReady()
      }).catch(falla)
    } catch (e) { falla(e) }
    return () => { vivo = false; paseo.current = null; avisa.current.onPlaza(null); p?.destruye(); c.remove() }
  }, [])
  return <span ref={ancla} hidden />
}
