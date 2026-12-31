import { BETS, isMata, strength, teamOf, type CardId, type PlayerView, type Round, type Team } from '../engine'

/** Cuánta expectación hay: 0 nada, 1 se empieza a mirar, 2 todos pendientes, 3 silencio. */
export type Tension = 0 | 1 | 2 | 3

/** Sale solo de lo que toda la mesa sabe: lo apostado y el marcador. */
export function tension({ stake, pending, rules, scores, chicas, phase }: PlayerView): Tension {
  if (phase.startsWith('fin')) return 0
  const level = pending ? BETS[pending.level] : stake
  const last = rules.chicaTarget - 1
  const deciding = Math.max(...scores) >= last && Math.max(...chicas) >= rules.chicasToWin - 1
  if (level >= 12 || deciding) return 3
  return level >= 6 ? 2 : level >= 3 ? 1 : 0
}

/** Carta que acaba de sorprender a la mesa: una mata que gana a otra carta buena, o que se lleva la ronda. */
export function brilliant({ plays, winner }: Round): CardId | null {
  const last = plays.at(-1)
  if (!last || plays.length < 2) return null
  const before = Math.max(...plays.slice(0, -1).map((p) => strength(p.card)))
  const mine = strength(last.card)
  if (mine <= before) return null
  return (isMata(last.card) && before >= 8) || (winner !== null && before >= 10) ? last.card : null
}

/** Cómo se vive el final de la mano: quién la gana y con cuánta fuerza, de 0 a 1. */
export interface Finale { winner: Team; force: number }
export function finale({ result, phase, seat, chicas }: PlayerView): Finale | null {
  if (!result || result.winner === null) return null
  if (phase === 'fin-partida') return { winner: chicas[teamOf(seat)] > chicas[1 - teamOf(seat)] ? teamOf(seat) : ((1 - teamOf(seat)) as Team), force: 1 }
  // Una retirada no se aplaude: solo se comenta.
  if (result.reason === 'no-quiero') return { winner: result.winner, force: result.points >= 6 ? 0.5 : 0 }
  return { winner: result.winner, force: phase === 'fin-chica' ? 1 : result.points >= 9 ? 0.8 : result.points >= 6 ? 0.6 : result.points >= 3 ? 0.4 : 0 }
}
