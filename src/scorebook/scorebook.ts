/** Anotador de partidas físicas. El marcador se deduce de las anotaciones, así que deshacer es quitar la última. */
export interface Entry { team: 0 | 1; points: number }
export interface Match {
  id: string
  startedAt: string
  finishedAt: string | null
  names: [string, string]
  target: number
  chicasToWin: 1 | 2
  /** Torneo al que pertenece, si lo hay. */
  event: string
  entries: Entry[]
  /** Alguien estaba aprendiendo a jugar. No viaja en el enlace. */
  teaching?: boolean
}

export interface Tally {
  scores: [number, number]
  chicas: [number, number]
  /** Marcador final de cada chica terminada. */
  finished: [number, number][]
  winner: 0 | 1 | null
}

export function tally(match: Pick<Match, 'entries' | 'target' | 'chicasToWin'>): Tally {
  let scores: [number, number] = [0, 0]
  const chicas: [number, number] = [0, 0]
  const finished: [number, number][] = []
  let winner: 0 | 1 | null = null
  for (const { team, points } of match.entries) {
    if (winner !== null) break
    scores[team] = Math.min(match.target, scores[team] + points)
    if (scores[team] < match.target) continue
    chicas[team]++
    finished.push(scores)
    scores = [0, 0]
    if (chicas[team] >= match.chicasToWin) winner = team
  }
  return { scores, chicas, finished, winner }
}

export interface Standing { name: string; played: number; won: number; chicasFor: number; chicasAgainst: number }

/** Clasificación de un torneo a partir de sus partidas terminadas. */
export function standings(matches: readonly Match[], event: string): Standing[] {
  const table = new Map<string, Standing>()
  for (const m of matches) {
    const t = tally(m)
    if (m.event !== event || t.winner === null) continue
    m.names.forEach((name, i) => {
      const key = name.trim().toLocaleLowerCase('es')
      const row = table.get(key) ?? { name, played: 0, won: 0, chicasFor: 0, chicasAgainst: 0 }
      row.played++
      if (t.winner === i) row.won++
      row.chicasFor += t.chicas[i]
      row.chicasAgainst += t.chicas[1 - i]
      table.set(key, row)
    })
  }
  return [...table.values()].sort((a, b) => b.won - a.won || b.chicasFor - b.chicasAgainst - (a.chicasFor - a.chicasAgainst) || a.name.localeCompare(b.name, 'es'))
}

// ── Compartir sin servidor: la partida viaja dentro del enlace ─────────────

type Packed = [version: 1, id: string, started: string, finished: string | null, a: string, b: string, target: number, chicas: number, event: string, entries: string]

export function encodeMatch(m: Match): string {
  const entries = m.entries.map((e) => `${e.team ? 'b' : 'a'}${e.points}`).join('')
  const packed: Packed = [1, m.id, m.startedAt, m.finishedAt, m.names[0], m.names[1], m.target, m.chicasToWin, m.event, entries]
  const bytes = new TextEncoder().encode(JSON.stringify(packed))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

/** Devuelve `null` si el enlace está roto: viene de fuera y no se da por bueno. */
export function decodeMatch(code: string): Match | null {
  try {
    const bytes = Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
    const p = JSON.parse(new TextDecoder().decode(bytes)) as unknown[]
    if (!Array.isArray(p) || p[0] !== 1) return null
    const text = (x: unknown) => String(x ?? '').slice(0, 40)
    const date = (x: unknown) => (typeof x === 'string' && !Number.isNaN(Date.parse(x)) ? x : null)
    const startedAt = date(p[2])
    const target = Number(p[6])
    const entries = [...String(p[9]).matchAll(/([ab])(\d{1,2})/g)].slice(0, 500).map((m) => ({ team: m[1] === 'b' ? 1 : 0, points: Number(m[2]) }) as Entry)
    if (!startedAt || !(target >= 1 && target <= 100)) return null
    return { id: text(p[1]), startedAt, finishedAt: date(p[3]), names: [text(p[4]), text(p[5])], target, chicasToWin: p[7] === 1 ? 1 : 2, event: text(p[8]), entries }
  } catch {
    return null
  }
}
