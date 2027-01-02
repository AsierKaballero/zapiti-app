import { expect, it } from 'vitest'
import { mateOf, recordMate } from '../achievements/mates'
import type { Sureness } from '../ai'
import type { Seat, SenaId } from '../engine'
import { calloutsOf, tellingCallout } from './callouts'
import type { HandLog, LogEvent } from './log'

const sena = (seat: Seat, s: SenaId): LogEvent => ({ type: 'sena', seat, sena: s, seenBy: [] })
const aviso = (from: Seat, s: SenaId, sure: Sureness, seat: Seat = 2): LogEvent => ({ type: 'aviso', seat, about: { from, sena: s, sure } })
const hand = (...events: LogEvent[]): HandLog => ({ scores: [0, 0], chicas: [0, 0], handNumber: 1, mano: 0, cards: [['5-oros', '6-oros', '4-oros'], ['3-oros', '5-copas', '6-copas'], ['10-oros', '11-oros', '12-oros'], ['7-copas', '4-copas', '5-bastos']], events })

it('dice si acertó, si se confundió o si le engañaban', () => {
  const log = hand(sena(1, 'tres'), aviso(1, 'tres', 'seguro'), aviso(1, 'dos', 'creo'), sena(3, 'cuatro'), aviso(3, 'cuatro', 'seguro'), aviso(1, 'tres', 'seguro', 0))
  expect(calloutsOf(log, 0).map((c) => c.verdict)).toEqual(['acierto', 'confusion', 'engano'])
})

it('se cuenta antes el fallo de quien iba seguro que el acierto o la duda', () => {
  const all = calloutsOf(hand(aviso(3, 'as', 'quiza'), sena(1, 'tres'), aviso(1, 'tres', 'seguro'), aviso(3, 'dos', 'creo')), 0)
  expect(tellingCallout(all)?.about.sena).toBe('dos')
  expect(tellingCallout([])).toBeNull()
})

it('lo que dijo dudando no cuenta en sus aciertos', () => {
  const log = hand(sena(1, 'tres'), aviso(1, 'tres', 'seguro'), aviso(3, 'dos', 'creo'), aviso(3, 'as', 'quiza'))
  const state = recordMate(recordMate({}, 'ovidio', [log], true), 'ovidio', [], false)
  expect(mateOf(state, 'ovidio')).toEqual({ games: 2, won: 1, calls: 2, right: 1 })
  expect(mateOf(state, 'nico').games).toBe(0)
})
