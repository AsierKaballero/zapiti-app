import { useEffect, useState, type ReactNode } from 'react'

const done = new Set<string>(), queue: (() => void)[] = []
/** De uno en uno y soltando el hilo entre medias, para que la pantalla responda mientras tanto. */
const next = () => { queue[0]?.(); queue.shift(); if (queue.length) setTimeout(next) }
const enqueue = (job: () => void) => { if (queue.push(job) === 1) setTimeout(next) }

/**
 * Un dibujo labrado, que tarda en hacerse, cuando le llega el turno. Mientras, deja su hueco, `size`, para que nada se mueva.
 * `name`: el dibujo; si ya se hizo antes, sale en el acto.
 */
export function Later({ name, size: [width, height], children }: { name: string; size: readonly [number, number]; children: () => ReactNode }) {
  const [ready, setReady] = useState(() => done.has(name))
  useEffect(() => {
    if (ready) return
    let here = true
    enqueue(() => { if (here) { done.add(name); setReady(true) } })
    return () => { here = false }
  }, [name, ready])
  return ready ? children() : <span className="later-art" style={{ width, aspectRatio: `${width} / ${height}` }} />
}
