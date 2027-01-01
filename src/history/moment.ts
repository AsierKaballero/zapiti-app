import { likelyWinner, winChance, type Judgement } from '../ai'
import { createRandom, isHonest, partnerOf, stakeAt, strength, teamOf, viewFor, type CardId, type Seat, type SenaId } from '../engine'
import type { Step } from './log'
import { isDecision, isMistake, judgeHand } from './review'

/** Lo más importante que pasó en una mano. `at` es el paso, para poder volver a él si la decisión fue tuya. */
export type Moment = { at: number } & (
  /** Tu peor decisión. */
  | { kind: 'fallo'; verdict: Judgement }
  /** Un rival apostó sin cartas. `paid`: os retirasteis. */
  | { kind: 'farol'; seat: Seat; paid: boolean }
  | { kind: 'farol-tuyo' }
  /** Te retiraste a tiempo. `saved`: lo que se habría perdido de más. */
  | { kind: 'buena-retirada'; saved: number }
  | { kind: 'retirada-cara' }
  | { kind: 'sena-perdida'; seat: Seat; sena: SenaId }
  | { kind: 'sena-cazada'; by: Seat; sena: SenaId }
  /** Tu carta decidió la mano. */
  | { kind: 'carta'; card: CardId }
)

/** Por debajo de esto, quien apuesta va de farol. */
const BLUFF = 0.5

const isBet = ({ event }: Step) => event?.type === 'bet' || (event?.type === 'answer' && event.answer === 'subir')

/** Las apuestas y subidas de una mano, en orden. */
export const betsOf = (steps: readonly Step[]): Step[] => steps.filter(isBet)

/** Si quien apostó en ese paso lo hacía con más cara que cartas. */
export function wasBluff(step: Step, seat: Seat): boolean {
  return winChance({ view: viewFor(step.before, seat), senas: [], rivalTrust: 0 }, 200, createRandom(step.before.handNumber * 17 + 3)) < BLUFF && likelyWinner(step.before) !== teamOf(seat)
}

/** Si `me` se retiró de una apuesta que iba en serio y que habría perdido. */
export function wasTimelyFold(steps: readonly Step[], me: Seat): boolean {
  const end = steps[steps.length - 1], bet = steps.findLast(isBet)
  return end.after.hand.result?.reason === 'no-quiero' && isDecision(end, me) && !!bet?.event && !wasBluff(bet, bet.event.seat) && likelyWinner(end.before) !== teamOf(me)
}

/** Resume la mano en un solo momento. `null` si no hubo nada que contar. */
export function keyMoment(steps: readonly Step[], me: Seat, judged = judgeHand(steps, me)): Moment | null {
  const { result } = steps[steps.length - 1].after.hand
  if (!result) return null
  const us = teamOf(me)
  const mistakes = judged.flatMap((verdict, at) => (verdict && isMistake(verdict) ? [{ kind: 'fallo' as const, at, verdict }] : []))
  const worst = mistakes.toSorted((a, b) => Number(b.verdict.level === 'error') - Number(a.verdict.level === 'error') || a.at - b.at)[0]
  const lost = result.winner !== null && result.winner !== us
  if (worst?.verdict.level === 'error') return worst

  const lastBet = steps.findLastIndex(isBet)
  const bettor = lastBet < 0 ? null : steps[lastBet].event!.seat
  if (result.reason === 'no-quiero' && bettor !== null) {
    const at = steps.length - 1
    if (teamOf(bettor) !== us) {
      if (wasBluff(steps[lastBet], bettor)) return { kind: 'farol', at: lastBet, seat: bettor, paid: true }
      const { before } = steps[at]
      if (likelyWinner(before) !== us) return { kind: 'buena-retirada', at, saved: stakeAt(before, before.hand.pending!.level) - result.points }
      return isDecision(steps[at], me) ? { kind: 'retirada-cara', at } : null
    }
    if (bettor === me && wasBluff(steps[lastBet], me)) return { kind: 'farol-tuyo', at: lastBet }
  }

  if (lost) {
    const partner = partnerOf(me, steps[0].before.rules.players)
    // Las falsas no se cuentan: son para engañar.
    const missed = steps.findIndex(({ event, before }) => event?.type === 'sena' && event.seat === partner && event.sena !== 'nada' && !event.seenBy.includes(me) && isHonest(event.sena, before.hand.cards[partner]))
    if (missed >= 0) return { kind: 'sena-perdida', at: missed, seat: partner, sena: (steps[missed].event as { sena: SenaId }).sena }
    const caught = steps.findIndex(({ event }) => event?.type === 'sena' && event.seat === me && event.seenBy.some((s) => teamOf(s) !== us))
    if (caught >= 0) { const event = steps[caught].event as { sena: SenaId; seenBy: readonly Seat[] }; return { kind: 'sena-cazada', at: caught, by: event.seenBy.find((s) => teamOf(s) !== us)!, sena: event.sena } }
  }
  if (worst) return worst
  const bluff = steps.findIndex((s) => isBet(s) && teamOf(s.event!.seat) !== us && wasBluff(s, s.event!.seat))
  if (bluff >= 0) return { kind: 'farol', at: bluff, seat: steps[bluff].event!.seat, paid: false }
  if (result.winner === us && result.reason === 'rondas') {
    const { rounds } = steps[steps.length - 1].after.hand
    const won = rounds.findLast((r) => r.winner === us)
    const mine = won?.plays.find((p) => p.seat === me)
    if (mine && won && strength(mine.card) === Math.max(...won.plays.map((p) => strength(p.card))) && strength(mine.card) >= 8) return { kind: 'carta', at: steps.findIndex((s) => s.event?.type === 'play' && s.event.card === mine.card), card: mine.card }
  }
  return null
}

/** Quiénes captaron alguna seña tuya en la mano; `null` si no hiciste ninguna. */
export function whoSaw(steps: readonly Step[], me: Seat): Seat[] | null {
  const mine = steps.flatMap(({ event }) => (event?.type === 'sena' && event.seat === me ? [event.seenBy] : []))
  return mine.length ? [...new Set(mine.flat())].toSorted() : null
}

/** Por qué tu compañero jugó su carta más importante. */
export type Reason = 'consigna' | 'tu-sena' | 'ya-ganabas' | 'lo-justo' | 'no-llegaba' | 'abrir'
export interface Explanation { card: CardId; reason: Reason }

export function explainPartner(steps: readonly Step[], me: Seat): Explanation | null {
  const partner = partnerOf(me, steps[0].before.rules.players)
  const all = steps.flatMap((step, at): (Explanation & { weight: number })[] => {
    const { event, before } = step
    if (event?.type !== 'play' || event.seat !== partner) return []
    const powers = before.hand.cards[partner].map(strength)
    if (new Set(powers).size < 2) return []
    const { card } = event
    const mine = strength(card)
    const low = mine === Math.min(...powers)
    const { plays } = before.hand.rounds[before.hand.rounds.length - 1]
    const said = steps.slice(0, at).some((s) => s.event?.type === 'say' && s.event.seat === me && s.event.speech !== 'quieres' && s.before.hand.rounds.length === before.hand.rounds.length && s.event.speech === (low ? 'ven-a-mi' : 'mata'))
    if (said) return [{ card, reason: 'consigna', weight: 5 }]
    const top = Math.max(0, ...plays.map((p) => strength(p.card)))
    const signed = steps.slice(0, at).some((s) => s.event?.type === 'sena' && s.event.seat === me && s.event.seenBy.includes(partner) && s.event.sena !== 'nada')
    if (low && plays.length && plays.find((p) => strength(p.card) === top)!.seat === me) return [{ card, reason: 'ya-ganabas', weight: 3 }]
    if (low && signed && !plays.some((p) => p.seat === me)) return [{ card, reason: 'tu-sena', weight: 4 }]
    if (plays.length && mine > top) return [{ card, reason: 'lo-justo', weight: mine >= 9 ? 3 : 1 }]
    if (plays.length && Math.max(...powers) <= top) return [{ card, reason: 'no-llegaba', weight: 2 }]
    return !plays.length && !low && mine === Math.max(...powers) ? [{ card, reason: 'abrir', weight: 1 }] : []
  })
  const best = all.toSorted((a, b) => b.weight - a.weight)[0]
  return best ? { card: best.card, reason: best.reason } : null
}

/** Paso con la decisión tuya que se puede repetir para probar otra cosa, o `null` si no la hubo. */
export function replayPoint(steps: readonly Step[], moment: Moment, me: Seat): number | null {
  // Si os retirasteis ante un farol, lo que se repite es la respuesta.
  const at = moment.kind === 'farol' && moment.paid ? steps.length - 1 : moment.at
  return ['fallo', 'farol', 'retirada-cara', 'buena-retirada'].includes(moment.kind) && isDecision(steps[at], me) ? at : null
}
