import { useEffect, useRef } from 'react'
import { outfitKey, type Outfit } from '../content/wardrobe'
import type { Traits } from '../profile/traits'
import { Jugador } from './jugador'
import { ENCUADRES, Estudio } from './retrato'

/** El personaje en 3D: respira, parpadea y se gira con el dedo. Se descarga aparte, como la mesa. */
export default function Figura({ id, ropa, rasgos, encuadre = 'medio', label, onFail }: { id: string; ropa: Outfit; rasgos: Traits | null; encuadre?: keyof typeof ENCUADRES; label: string; onFail: () => void }) {
  const hueco = useRef<HTMLDivElement>(null), estudio = useRef<Estudio | null>(null), jugador = useRef<Jugador | null>(null), giro = useRef(0), falla = useRef(onFail), plano = useRef(encuadre)
  useEffect(() => { falla.current = onFail }, [onFail])
  useEffect(() => { plano.current = encuadre }, [encuadre])

  useEffect(() => {
    const host = hueco.current!, c = document.createElement('canvas')
    let e: Estudio, cuadro = 0, antes = 0
    try { e = estudio.current = new Estudio(host.clientWidth, host.clientHeight, plano.current, Math.min(2, devicePixelRatio), c) } catch { falla.current(); return }
    const roto = () => falla.current()
    c.addEventListener('webglcontextlost', roto); host.append(c)
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
    const anima = (t: number) => {
      cuadro = requestAnimationFrame(anima)
      const dt = Math.min(.05, (t - antes) / 1000); antes = t
      const j = jugador.current
      if (!j || document.hidden) return
      j.update(quieto ? 0 : dt); j.root.rotation.y += (giro.current - j.root.rotation.y) * Math.min(1, dt * 12); e.encuadra(plano.current, quieto ? 1 : Math.min(1, dt * 6)); e.dibuja()
    }
    cuadro = requestAnimationFrame(anima)
    return () => { cancelAnimationFrame(cuadro); c.removeEventListener('webglcontextlost', roto); jugador.current = null; estudio.current = null; e.cierra(); c.remove() }
  }, [])

  useEffect(() => {
    const e = estudio.current
    if (!e) return
    let vivo = true
    Jugador.crea(id, e.mats, { ropa, rasgos, entero: true }).then((j) => {
      if (!vivo || estudio.current !== e) return
      const viejo = jugador.current; if (viejo) { e.escena.remove(viejo.root); viejo.suelta() }
      j.posa(); j.parpadea(); j.root.rotation.y = giro.current; e.escena.add(j.root); jugador.current = j
      if (viejo) j.reacciona('puno', .5)
      hueco.current!.dataset.lista = `${[id, outfitKey(ropa), ...Object.values(rasgos ?? {})].filter(Boolean).join(' ')}`
    }, () => { if (vivo) falla.current() })
    return () => { vivo = false }
  }, [id, ropa, rasgos])

  const arrastra = (ev: React.PointerEvent) => { if (ev.buttons) giro.current = Math.max(-1.3, Math.min(1.3, giro.current + ev.movementX * .012)) }
  return <div className="figura" ref={hueco} role="img" aria-label={label} onPointerDown={(ev) => ev.currentTarget.setPointerCapture(ev.pointerId)} onPointerMove={arrastra} />
}
