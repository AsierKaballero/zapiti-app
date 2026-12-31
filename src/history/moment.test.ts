import { describe, expect, it } from 'vitest'
import { DEFAULT_RULES, type CardId, type Seat } from '../engine'
import { replayHand, type LogEvent } from './log'
import { explainPartner, keyMoment, replayPoint, whoSaw } from './moment'

const strong: CardId[][] = [['4-bastos', '7-copas', '4-oros'], ['5-oros', '6-oros', '10-oros'], ['5-copas', '6-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']]
const weak: CardId[][] = [['4-oros', '4-copas', '5-oros'], ['4-bastos', '7-copas', '10-oros'], ['6-copas', '5-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']]
const hand = (cards: CardId[][], events: LogEvent[], mano: Seat = 1) => replayHand(DEFAULT_RULES, { scores: [0, 0], chicas: [0, 0], handNumber: 1, mano, cards, events })
const bet = (seat: Seat): LogEvent => ({ type: 'bet', seat })
const leave = (seat: Seat): LogEvent => ({ type: 'answer', seat, answer: 'no-quiero' })
const play = (seat: Seat, card: CardId): LogEvent => ({ type: 'play', seat, card })

describe('momento clave', () => {
  it('retirarse con mala mano ante una buena se reconoce, y dice lo que te ahorraste', () => {
    const steps = hand(weak, [bet(1), leave(0)])
    const moment = keyMoment(steps, 0)!
    expect(moment).toMatchObject({ kind: 'buena-retirada', at: 2 })
    expect((moment as { saved: number }).saved).toBeGreaterThan(0)
  })

  it('retirarse con la mejor mano es el fallo de la mano y se puede repetir', () => {
    const steps = hand(strong, [bet(1), leave(0)])
    const moment = keyMoment(steps, 0)!
    expect(moment.kind).toBe('fallo')
    expect(replayPoint(steps, moment, 0)).toBe(2)
  })

  it('no se resume una mano sin acabar', () => {
    expect(keyMoment(hand(strong, [bet(1)]), 0)).toBeNull()
  })
})

describe('lo que cuenta tu compañero', () => {
  const plays = [play(1, '5-oros'), play(2, '5-copas')]

  it('si seguía tu consigna, lo dice', () => {
    expect(explainPartner(hand(strong, [{ type: 'say', seat: 0, speech: 'ven-a-mi' }, ...plays]), 0)).toEqual({ card: '5-copas', reason: 'consigna' })
  })

  it('si vio tu seña y guardó lo bueno, lo dice; si no la vio, no', () => {
    const sena = (seenBy: Seat[]): LogEvent => ({ type: 'sena', seat: 0, sena: 'cuatro', seenBy })
    expect(explainPartner(hand(strong, [sena([2]), ...plays]), 0)?.reason).toBe('tu-sena')
    expect(explainPartner(hand(strong, [sena([]), ...plays]), 0)?.reason).not.toBe('tu-sena')
  })

  it('dice quién vio tus señas', () => {
    expect(whoSaw(hand(strong, []), 0)).toBeNull()
    expect(whoSaw(hand(strong, [{ type: 'sena', seat: 0, sena: 'cuatro', seenBy: [2, 1] }]), 0)).toEqual([1, 2])
  })
})
