import { RELIANCE, type Sureness } from './sight'
import { DECK, handWinner, partnerOf, senaById, shuffle, strength, teamOf, viewFor, type CardId, type GameState, type PlayerView, type Random, type Seat, type SenaId, type Team } from '../engine'

export interface SeenSena { from: Seat; sena: SenaId; /** No la vio: se la ha contado su compañero. */ told?: true; /** Lo seguro que está quien la vio. Sin ello, la vio bien. */ sure?: Sureness }

/** Confianza en la seña de un rival que te cuenta tu compañero: te fías de él, pero al rival le pudo engañar. */
const TOLD_TRUST = 0.9

/** Todo lo que sabe un bot: su vista legal más las señas que ha visto. */
export interface Knowledge {
  view: PlayerView
  senas: readonly SeenSena[]
  /** Confianza en las señas de un rival, de 0 a 1. */
  rivalTrust: number
  /** Probabilidad de suponer buenas cartas a la pareja rival que apostó. */
  betRead?: number
}

interface SimPlay { seat: Seat; s: number }

/**
 * Probabilidad de ganar la mano con cada carta propia, imaginando repartos
 * compatibles con lo visto. Nunca usa las cartas reales de los demás.
 */
export function estimate(k: Knowledge, simulations: number, random: Random): Map<CardId, number> {
  const { view } = k
  const candidates = [...new Map(view.cards.map((c) => [strength(c), c])).values()]
  const wins = new Map<CardId, number>(candidates.map((c) => [c, 0]))
  if (!candidates.length) return wins
  const known = new Set<CardId>([...view.cards, ...view.rounds.flatMap((r) => r.plays.map((p) => p.card))])
  const unseen = DECK.filter((c) => !known.has(c))
  const mine = view.cards.map(strength)
  for (let i = 0; i < simulations; i++) {
    const hands = imagineRead(k, unseen, random)
    for (const card of candidates) {
      const world = hands.map((h) => [...h])
      world[view.seat] = [...mine]
      const winner = rollout(view, world, strength(card))
      if (winner === teamOf(view.seat)) wins.set(card, wins.get(card)! + 1)
      else if (winner === 'nadie') wins.set(card, wins.get(card)! + 0.5)
    }
  }
  for (const c of candidates) wins.set(c, wins.get(c)! / simulations)
  return wins
}

/** Probabilidad de ganar la mano jugando lo mejor posible. */
export function winChance(k: Knowledge, simulations: number, random: Random): number {
  if (!k.view.cards.length) return certainty(k, simulations, random)
  return Math.max(...estimate(k, simulations, random).values())
}

/** Sin cartas en la mano ya solo cuenta lo que hagan los demás. */
function certainty(k: Knowledge, simulations: number, random: Random): number {
  const known = new Set<CardId>(k.view.rounds.flatMap((r) => r.plays.map((p) => p.card)))
  const unseen = DECK.filter((c) => !known.has(c))
  let wins = 0
  for (let i = 0; i < simulations; i++) if (rollout(k.view, imagineRead(k, unseen, random), null) === teamOf(k.view.seat)) wins++
  return wins / simulations
}

/**
 * Quién ganaría la mano con las cartas reales de todos, si cada uno juega con sentido común.
 * Es para contar la mano cuando ya ha acabado: nunca debe llegar a quien aún decide.
 */
export function likelyWinner(state: GameState): Team | 'nadie' {
  return rollout(viewFor(state, state.hand.turn), state.hand.cards.map((c) => c.map(strength)), null)
}

/** Si los rivales apostaron, da más peso a los repartos en que llevan algo. */
function imagineRead(k: Knowledge, unseen: readonly CardId[], random: Random): number[][] {
  const hands = imagineHands(k, unseen, random)
  const { lastRaiser, seat } = k.view
  if (!k.betRead || lastRaiser === null || lastRaiser === teamOf(seat) || random() >= k.betRead) return hands
  const other = imagineHands(k, unseen, random)
  const best = (h: number[][]) => Math.max(0, ...h.filter((_, s) => teamOf(s) === lastRaiser).flat())
  return best(other) > best(hands) ? other : hands
}

function imagineHands(k: Knowledge, unseen: readonly CardId[], random: Random): number[][] {
  const { view } = k
  const pool = shuffle(unseen, random)
  const hands: number[][] = view.cardCounts.map(() => [])
  const weak = new Set<Seat>()
  for (const { from, sena, told, sure } of k.senas) {
    if (from === view.seat) continue
    const trust = teamOf(from) === teamOf(view.seat) ? 0.96 : sure ? RELIANCE[sure] * k.rivalTrust : told ? TOLD_TRUST : k.rivalTrust
    if (random() > trust) continue
    const target = senaById(sena).strength
    if (target === null) { weak.add(from); continue }
    const alreadyPlayed = view.rounds.some((r) => r.plays.some((p) => p.seat === from && strength(p.card) === target))
    if (alreadyPlayed || hands[from].length >= view.cardCounts[from]) continue
    const at = pool.findIndex((c) => strength(c) === target)
    if (at >= 0) hands[from].push(strength(pool.splice(at, 1)[0]))
  }
  view.cardCounts.forEach((count, seat) => {
    if (seat === view.seat) return
    while (hands[seat].length < count) {
      let at = pool.length - 1
      if (weak.has(seat)) {
        const low = pool.findIndex((c) => strength(c) < 8)
        if (low >= 0) at = low
      }
      hands[seat].push(strength(pool.splice(at, 1)[0]))
    }
  })
  return hands
}

/** Juega la mano hasta el final con una táctica sencilla. */
function rollout(view: PlayerView, hands: number[][], first: number | null): Team | 'nadie' {
  const players = view.rules.players
  const winners: (Team | 'tie')[] = view.rounds.filter((r) => r.winner !== null).map((r) => r.winner!)
  const last = view.rounds[view.rounds.length - 1]
  let plays: SimPlay[] = last.winner === null ? last.plays.map((p) => ({ seat: p.seat, s: strength(p.card) })) : []
  let turn = view.turn
  let forced = first
  for (;;) {
    const done = handWinner(winners, view.mano, view.rules)
    if (done !== null) return done
    while (plays.length < players) {
      const hand = hands[turn]
      const s = forced !== null && turn === view.seat ? forced : tactic(turn, hand, plays, winners, players)
      if (turn === view.seat) forced = null
      hand.splice(hand.indexOf(s), 1)
      plays.push({ seat: turn, s })
      turn = (turn + 1) % players
    }
    const top = Math.max(...plays.map((p) => p.s))
    const best = plays.filter((p) => p.s === top)
    const tie = best.some((p) => teamOf(p.seat) !== teamOf(best[0].seat))
    winners.push(tie ? 'tie' : teamOf(best[0].seat))
    turn = tie ? best[best.length - 1].seat : best[0].seat
    plays = []
  }
}

function tactic(seat: Seat, hand: readonly number[], plays: readonly SimPlay[], winners: readonly (Team | 'tie')[], players: number): number {
  const high = Math.max(...hand)
  const low = Math.min(...hand)
  if (!plays.length) return high
  const top = Math.max(...plays.map((p) => p.s))
  const best = plays.filter((p) => p.s === top)
  const partnerWins = best.every((p) => p.seat === partnerOf(seat, players))
  if (partnerWins && (top >= 10 || plays.length === players - 1)) return low
  const beating = hand.filter((s) => s > top)
  if (beating.length) return Math.min(...beating)
  // Con la primera ganada, empatar basta.
  if (winners.includes(teamOf(seat)) && hand.includes(top)) return top
  return low
}
