import { useEffect, useRef } from 'react'
import type { Felt } from '../../content/prizes'
import { tapeteUrl } from '../../ui/labrado/tapetes'

/** La imagen se hace a la medida de la mesa, de 80 en 80 puntos para no rehacerla por cada cambio pequeño. */
const redondo = (n: number) => Math.max(160, Math.round((n * 1.5) / 80) * 80)

/** Pone el dibujo del tapete en la mesa plana. */
export function useFelt(felt: Felt, flat: boolean) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !flat) return
    const pinta = () => { el.style.background = `url(${tapeteUrl(felt, redondo(el.clientWidth), redondo(el.clientHeight))}) 0 0 / 100% 100%` }
    const ro = new ResizeObserver(pinta)
    ro.observe(el)
    return () => { ro.disconnect(); el.style.background = '' }
  }, [felt, flat])
  return ref
}
