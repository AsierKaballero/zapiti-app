import type { TableSkills } from '../ai'
import type { CharacterId } from '../content/characters'
import type { Pair, RuleSet } from '../engine'
import type { HandLog } from './log'
import type { Grade } from './review'

/** Partida terminada, con todo lo necesario para repasarla. */
export interface ArchivedGame {
  /** Fecha ISO, la misma con la que se anota en el ranking. */
  at: string
  seed: number
  /** Quién se sentaba a la mesa. Sin él, lo dice la semilla. */
  cast?: readonly CharacterId[]
  skills: TableSkills
  rules: RuleSet
  won: boolean
  abandoned?: boolean
  scores: Pair<number>
  chicas: Pair<number>
  hands: readonly HandLog[]
  /** Aciertos en tus decisiones. Se calcula después de la partida. */
  grade?: Grade
}

export const gameId = (game: Pick<ArchivedGame, 'at'>): string => String(Date.parse(game.at))

const KEEP = 50
/** El navegador da unos 5 millones de caracteres: el historial no debe dejar sin sitio a la partida en curso. */
const MAX_CHARS = 2_000_000

/** Añade la partida al principio y descarta las más antiguas que no quepan. */
export function archiveGame(games: readonly ArchivedGame[], game: ArchivedGame): ArchivedGame[] {
  if (!game.hands.length) return [...games]
  let room = MAX_CHARS
  const all = [game, ...games].slice(0, KEEP)
  const cut = all.findIndex((g, i) => (room -= JSON.stringify(g).length) < 0 && i > 0)
  return cut < 0 ? all : all.slice(0, cut)
}
