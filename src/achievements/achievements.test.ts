import { describe, expect, it } from 'vitest'
import { DEFAULT_RULES, type CardId, type Seat } from '../engine'
import type { HandLog, LogEvent } from '../history/log'
import { factsOf, knows, learned, recordGame, recordTell, TELLS_TO_READ, type DossierState } from './dossier'
import { FEAT_IDS, FEATS, levelOf, levelUps, recordFeats } from './feats'

describe('fichas', () => {
  it('se completan jugando en su contra y fijándose en su gesto', () => {
    let s: DossierState = {}
    expect(factsOf(s, 'ovidio')).toEqual([])
    s = recordGame(s, ['ovidio', 'vitoria'], false)
    expect(factsOf(s, 'ovidio')).toEqual(['estilo'])
    for (let i = 1; i <= TELLS_TO_READ; i++) { expect(knows(s, 'ovidio', 'significado')).toBe(false); s = recordTell(s, 'ovidio'); expect(knows(s, 'ovidio', 'gesto')).toBe(true) }
    expect(knows(s, 'ovidio', 'significado')).toBe(true)
    expect(factsOf(recordGame(s, ['ovidio'], true), 'ovidio')).toHaveLength(4)
    expect(factsOf(s, 'vitoria')).toEqual(['estilo'])
  })

  it('la frase cuenta como el gesto para saber qué significa', () => {
    const s = recordTell(recordTell(recordTell({}, 'nico', 'said'), 'nico'), 'nico', 'said')
    expect(factsOf(s, 'nico')).toEqual(['gesto', 'frase', 'significado'])
    // Las fichas guardadas antes de que hubiera frases siguen valiendo.
    expect(factsOf({ nico: { games: 1, won: 0, tells: 3 } as never }, 'nico')).toEqual(['estilo', 'gesto', 'significado'])
  })

  it('cuenta solo lo nuevo', () => {
    const before = recordGame({}, ['ovidio'], false)
    expect(learned(before, recordGame(before, ['ovidio', 'nico'], true), ['ovidio', 'vitoria', 'nico'])).toEqual([{ id: 'ovidio', facts: ['victoria'] }, { id: 'nico', facts: ['estilo', 'victoria'] }])
  })
})

describe('logros por jugadas', () => {
  const strong: CardId[][] = [['4-bastos', '7-copas', '4-oros'], ['5-oros', '6-oros', '10-oros'], ['5-copas', '6-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']]
  const weak: CardId[][] = [['4-oros', '4-copas', '5-oros'], ['4-bastos', '7-copas', '10-oros'], ['6-copas', '5-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']]
  const hand = (cards: CardId[][], mano: Seat, events: LogEvent[]): HandLog => ({ scores: [0, 0], chicas: [0, 0], handNumber: 1, mano, cards, events })
  const fold: LogEvent[] = [{ type: 'bet', seat: 0 }, { type: 'answer', seat: 1, answer: 'no-quiero' }]
  const count = (log: HandLog[], won: boolean) => recordFeats({}, DEFAULT_RULES, log, 0, won)

  it('un farol cuenta si cuela sin cartas y se gana la partida, una vez por partida', () => {
    expect(count([hand(weak, 0, fold), hand(weak, 0, fold)], true)).toEqual({ farol: 1 })
    expect(count([hand(weak, 0, fold)], false)).toEqual({})
    expect(count([hand(strong, 0, fold)], true)).toEqual({})
  })

  it('ir a por todas cuenta si ganas la mano con el ahorrisi en juego, lo cante quien lo cante', () => {
    const raise = (seat: Seat): LogEvent => ({ type: 'answer', seat, answer: 'subir' })
    const play = (seat: Seat, card: CardId): LogEvent => ({ type: 'play', seat, card })
    const all: LogEvent[] = [{ type: 'bet', seat: 1 }, raise(0), raise(1), raise(0), raise(1), raise(0), { type: 'answer', seat: 1, answer: 'quiero' }]
    const plays = [play(1, '5-oros'), play(2, '5-copas'), play(3, '5-bastos'), play(0, '4-bastos'), play(0, '7-copas'), play(1, '6-oros'), play(2, '6-copas'), play(3, '6-bastos')]
    expect(count([hand(strong, 1, [...all, ...plays])], true)).toEqual({ ahorrisi: 1 })
    const theirs: LogEvent[] = [{ type: 'bet', seat: 0 }, raise(1), raise(0), raise(1), raise(0), raise(1), { type: 'answer', seat: 0, answer: 'quiero' }]
    const mine = [play(0, '4-bastos'), play(1, '5-oros'), play(2, '5-copas'), play(3, '5-bastos'), play(0, '7-copas'), play(1, '6-oros'), play(2, '6-copas'), play(3, '6-bastos')]
    expect(count([hand(strong, 0, [...theirs, ...mine])], false)).toEqual({ ahorrisi: 1 })
    expect(count([hand(strong, 1, [...all.slice(0, 2), { type: 'answer', seat: 1, answer: 'no-quiero' }])], true)).toEqual({})
  })

  it('los niveles suben y avisan una sola vez', () => {
    for (const id of FEAT_IDS) expect(FEATS[id].levels).toEqual([...FEATS[id].levels].sort((a, b) => a - b))
    expect([0, 1, 4, 5, 99].map((n) => levelOf('farol', n))).toEqual([0, 1, 1, 2, 3])
    expect(levelUps({ farol: 4 }, { farol: 5 })).toEqual([{ id: 'farol', level: 2 }])
    expect(levelUps({ farol: 5 }, { farol: 6 })).toEqual([])
  })
})
