import { useEffect, useState } from 'react'

interface Box { x: number; y: number; w: number; h: number }
const MARGIN = 5
const same = (a: Box | null, b: Box | null) => a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h)

/**
 * Señala en pantalla lo que toca pulsar: el primer selector de `at` que se vea. Va por encima de la mesa y no estorba
 * al dedo. Busca el sitio cada poco, porque los asientos siguen a las cabezas y los botones cambian de lugar.
 */
export function Cue({ at }: { at: readonly string[] }) {
  const [box, setBox] = useState<Box | null>(null)
  const wanted = at.join('|')
  useEffect(() => {
    const look = () => {
      let found: Box | null = null
      for (const selector of wanted ? wanted.split('|') : []) {
        const r = document.querySelector(selector)?.getBoundingClientRect()
        if (r?.width) { found = { x: Math.round(r.x) - MARGIN, y: Math.round(r.y) - MARGIN, w: Math.round(r.width) + 2 * MARGIN, h: Math.round(r.height) + 2 * MARGIN }; break }
      }
      setBox((now) => (same(now, found) ? now : found))
    }
    look()
    const timer = setInterval(look, 100)
    return () => clearInterval(timer)
  }, [wanted])
  return box && <div className="cue" aria-hidden="true" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />
}
