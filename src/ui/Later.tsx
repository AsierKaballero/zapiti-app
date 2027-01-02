import { useEffect, useRef, useState, type ReactNode } from 'react'

const done = new Set<string>(), queue: (() => void)[] = []
/** De uno en uno y dejando pintar un fotograma entre medias, para que la pantalla responda mientras tanto. */
const next = () => { queue.shift()?.(); if (queue.length) rest() }
const rest = () => requestAnimationFrame(() => setTimeout(next, 16))
const enqueue = (job: () => void) => { if (queue.push(job) === 1) rest() }

/**
 * Un dibujo labrado, que tarda en hacerse, cuando está a punto de verse y le llega el turno. Mientras, deja su hueco, `size`, para
 * que nada se mueva. `name`: el dibujo; si ya se hizo antes, sale en el acto.
 */
export function Later({ name, size: [width, height], children }: { name: string; size: readonly [number, number]; children: () => ReactNode }) {
  const [ready, setReady] = useState(() => done.has(name)), gap = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (ready || !gap.current) return
    let here = true
    const near = new IntersectionObserver((seen) => {
      if (!seen.some((e) => e.isIntersecting)) return
      near.disconnect(); enqueue(() => { if (here) { done.add(name); setReady(true) } })
    }, { rootMargin: '300px' })
    near.observe(gap.current)
    return () => { here = false; near.disconnect() }
  }, [name, ready])
  return ready ? children() : <span ref={gap} className="later-art" style={{ width, aspectRatio: `${width} / ${height}` }} />
}
