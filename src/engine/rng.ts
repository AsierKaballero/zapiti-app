/** Azar reproducible: el estado es un número, así que una partida se puede guardar y repetir. */
export function nextRandom(state: number): [value: number, state: number] {
  const s = (state + 0x6d2b79f5) | 0
  let t = Math.imul(s ^ (s >>> 15), 1 | s)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s]
}

export type Random = () => number

export function createRandom(seed: number): Random {
  let state = seed | 0
  return () => {
    const [value, next] = nextRandom(state)
    state = next
    return value
  }
}

export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const randomSeed = (): number => Math.floor(Math.random() * 2 ** 31)
