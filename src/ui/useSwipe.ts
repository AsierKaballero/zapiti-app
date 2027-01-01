import { useRef, type TouchEvent } from 'react'

/** Pasar página con el dedo: `onStep` recibe 1 hacia delante y -1 hacia atrás. Arriba y abajo sigue desplazando la pantalla. */
export function useSwipe(onStep: (n: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null)
  return {
    // Con dos dedos se amplía: no es pasar página.
    onTouchStart: ({ touches }: TouchEvent) => { from.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null },
    onTouchEnd: ({ changedTouches }: TouchEvent) => {
      const start = from.current, end = changedTouches[0]; from.current = null
      if (!start) return
      const dx = end.clientX - start.x, dy = end.clientY - start.y
      if (Math.abs(dx) > 55 && Math.abs(dx) > 1.8 * Math.abs(dy)) onStep(dx < 0 ? 1 : -1)
    },
  }
}
