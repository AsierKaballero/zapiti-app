import { handWinner, strength, teamOf, type CardId, type GameState, type Seat, type Team } from '../engine'

/**
 * Cartas con las que la pareja de quien tiene el turno se asegura la mano, viendo las cartas de todos
 * y contra la mejor defensa. Tres cartas por jugador: cabe explorar todas las jugadas.
 */
export function winningCards({ rules, hand }: GameState): CardId[] {
  const n = rules.players
  const hands = hand.cards.map((c) => c.map(strength))
  const done = hand.rounds.filter((r) => r.winner !== null).map((r) => r.winner!)
  const table = hand.rounds[hand.rounds.length - 1].plays.map((p) => ({ seat: p.seat, s: strength(p.card) }))

  /** Si `team` gana la mano a partir de aquí. */
  const wins = (team: Team, turn: Seat, plays: { seat: Seat; s: number }[], winners: (Team | 'tie')[]): boolean => {
    const own = teamOf(turn) === team
    const options = new Set(hands[turn])
    for (const s of options) if (after(team, turn, s, plays, winners) === own) return own
    return !own
  }
  const after = (team: Team, turn: Seat, s: number, plays: { seat: Seat; s: number }[], winners: (Team | 'tie')[]): boolean => {
    const at = hands[turn].indexOf(s)
    hands[turn].splice(at, 1)
    const next = [...plays, { seat: turn, s }]
    let won: boolean
    if (next.length < n) won = wins(team, (turn + 1) % n, next, winners)
    else {
      const top = Math.max(...next.map((p) => p.s))
      const best = next.filter((p) => p.s === top)
      const tie = best.some((p) => teamOf(p.seat) !== teamOf(best[0].seat))
      const all: (Team | 'tie')[] = [...winners, tie ? 'tie' : teamOf(best[0].seat)]
      const result = handWinner(all, hand.mano, rules)
      won = result !== null ? result === team : wins(team, (tie ? best[best.length - 1] : best[0]).seat, [], all)
    }
    hands[turn].splice(at, 0, s)
    return won
  }
  return hand.cards[hand.turn].filter((c) => after(teamOf(hand.turn), hand.turn, strength(c), table, done))
}
