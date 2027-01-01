import { describe, expect, it } from 'vitest'
import { DEFAULT_RULES, type CardId, type Seat } from '../engine'
import type { HandLog, LogEvent } from '../history/log'
import { factsOf, knows, learned, recordGame, recordTell, TELLS_TO_READ, type DossierState } from './dossier'
import type { ArchivedGame } from '../history/archive'
import type { Match } from '../scorebook/scorebook'
import { Storage } from '../storage/storage'
import { catchUp } from './catchUp'
import { PLACE_IDS } from '../content/places'
import { FEAT_IDS, featOf, FEATS, levelOf, levelUps, placeFeats, recordFeats, type FeatId } from './feats'
import { deedsFrom, NO_DEEDS, recordScored } from './milestones'
import { NO_RECORDS, recordMarks } from './records'

describe('fichas', () => {
  it('se completan jugando en su contra y fijándose en su gesto', () => {
    let s: DossierState = {}
    expect(factsOf(s, 'ovidio')).toEqual([])
    s = recordGame(s, ['ovidio', 'vitoria'], false, true)
    expect(factsOf(s, 'ovidio')).toEqual(['estilo'])
    for (let i = 1; i <= TELLS_TO_READ; i++) { expect(knows(s, 'ovidio', 'significado')).toBe(false); s = recordTell(s, 'ovidio'); expect(knows(s, 'ovidio', 'gesto')).toBe(true) }
    expect(knows(s, 'ovidio', 'significado')).toBe(true)
    expect(factsOf(recordGame(s, ['ovidio'], true, true), 'ovidio')).toHaveLength(4)
    expect(factsOf(s, 'vitoria')).toEqual(['estilo'])
  })

  it('la frase cuenta como el gesto para saber qué significa', () => {
    const s = recordTell(recordTell(recordTell({}, 'nico', 'said'), 'nico'), 'nico', 'said')
    expect(factsOf(s, 'nico')).toEqual(['gesto', 'frase', 'significado'])
    // Las fichas guardadas antes de que hubiera frases siguen valiendo.
    expect(factsOf({ nico: { games: 1, won: 0, tells: 3 } as never }, 'nico')).toEqual(['estilo', 'gesto', 'significado'])
  })

  it('cuenta solo lo nuevo', () => {
    const before = recordGame({}, ['ovidio'], false, true)
    expect(learned(before, recordGame(before, ['ovidio', 'nico'], true, true), ['ovidio', 'vitoria', 'nico'])).toEqual([{ id: 'ovidio', facts: ['victoria'] }, { id: 'nico', facts: ['estilo', 'victoria'] }])
  })
})

describe('ficha sin consejos', () => {
  it('solo se marca al ganar sin haberlos pedido', () => {
    expect(knows(recordGame({}, ['nico'], true, true), 'nico', 'solo')).toBe(false)
    expect(knows(recordGame({}, ['nico'], false, false), 'nico', 'solo')).toBe(false)
    expect(knows(recordGame({}, ['nico'], true, false), 'nico', 'solo')).toBe(true)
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
    expect(count([hand(strong, 1, [...all, ...plays])], true)).toMatchObject({ ahorrisi: 1, 'mano-cara': 1 })
    const theirs: LogEvent[] = [{ type: 'bet', seat: 0 }, raise(1), raise(0), raise(1), raise(0), raise(1), { type: 'answer', seat: 0, answer: 'quiero' }]
    const mine = [play(0, '4-bastos'), play(1, '5-oros'), play(2, '5-copas'), play(3, '5-bastos'), play(0, '7-copas'), play(1, '6-oros'), play(2, '6-copas'), play(3, '6-bastos')]
    expect(count([hand(strong, 0, [...theirs, ...mine])], false)).toMatchObject({ ahorrisi: 1 })
    expect(count([hand(strong, 1, [...all.slice(0, 2), { type: 'answer', seat: 1, answer: 'no-quiero' }])], true)).toEqual({})
  })

  const play = (seat: Seat, card: CardId): LogEvent => ({ type: 'play', seat, card })
  const round = (...cards: CardId[]) => (from: Seat): LogEvent[] => cards.map((card, i) => play((from + i) % 4, card))
  const all = (log: HandLog[], won = true) => Object.keys(count(log, won)) as FeatId[]
  /** Ganas las dos primeras rondas con las matas. */
  const byForce = [...round('4-bastos', '5-oros', '5-copas', '5-bastos')(0), ...round('7-copas', '6-oros', '6-copas', '6-bastos')(0)]

  it('matar a otra mata con el 4 de bastos', () => {
    const cards: CardId[][] = [['4-bastos', '3-copas', '4-oros'], ['7-oros', '6-oros', '10-oros'], ['5-copas', '6-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']]
    expect(all([hand(cards, 0, [...round('4-bastos', '7-oros', '5-copas', '5-bastos')(0), ...round('3-copas', '6-oros', '6-copas', '6-bastos')(0)])])).toEqual(['matamatas'])
    expect(all([hand(strong, 0, byForce)])).toEqual([])
  })

  it('remontar y ganar con cartas flojas', () => {
    const cards: CardId[][] = [['11-oros', '12-oros', '4-oros'], ['12-copas', '5-oros', '6-oros'], ['5-copas', '6-copas', '4-copas'], ['5-bastos', '6-bastos', '5-espadas']]
    // Tu pareja pierde la primera y gana las otras dos.
    const events = [...round('4-oros', '12-copas', '5-copas', '5-bastos')(0), ...[play(1, '5-oros'), play(2, '6-copas'), play(3, '6-bastos'), play(0, '11-oros')], ...[play(0, '12-oros'), play(1, '6-oros'), play(2, '4-copas'), play(3, '5-espadas')]]
    expect(all([hand(cards, 0, events)])).toEqual(['con-lo-puesto', 'remontada'])
    expect(all([hand(strong, 0, byForce)])).not.toContain('remontada')
  })

  it('las señas cuentan según quién las vio, y solo si se gana la mano', () => {
    const sena = (seat: Seat, seenBy: Seat[]): LogEvent => ({ type: 'sena', seat, sena: seat === 0 ? 'cuatro' : 'nada', seenBy })
    expect(all([hand(strong, 0, [sena(0, [2]), ...byForce])])).toEqual(['sena-a-salvo'])
    expect(all([hand(strong, 0, [sena(0, [2]), sena(0, [1]), ...byForce])])).toEqual([])
    expect(all([hand(strong, 0, [sena(1, [0]), ...byForce])])).toEqual(['cazasenas'])
    expect(all([hand(strong, 0, [sena(1, [0]), { type: 'bet', seat: 0 }, { type: 'answer', seat: 1, answer: 'subir' }, { type: 'answer', seat: 0, answer: 'no-quiero' }])])).toEqual([])
  })

  it('retirarse a tiempo vale si la apuesta iba en serio', () => {
    const serious: CardId[][] = [['4-oros', '4-copas', '5-oros'], ['4-bastos', '7-copas', '10-oros'], ['6-copas', '5-copas', '10-copas'], ['7-oros', '1-espadas', '3-bastos']]
    const quit: LogEvent[] = [{ type: 'bet', seat: 1 }, { type: 'answer', seat: 0, answer: 'no-quiero' }]
    expect(all([hand(serious, 1, quit)], false)).toEqual(['buena-retirada'])
    expect(all([hand([serious[1], serious[0], serious[3], serious[2]], 1, quit)], false)).toEqual([])
  })

  it('ganar al ver, dar la vuelta al marcador y dejar a cero', () => {
    expect(all([{ ...hand(strong, 0, [{ type: 'al-ver', seat: 0, play: true }, ...byForce]), scores: [29, 12] }])).toEqual(['ganar-al-ver'])
    expect(all([{ ...hand(strong, 0, [{ type: 'al-ver', seat: 0, play: true }, ...byForce]), scores: [29, 0] }])).toEqual(['ganar-al-ver', 'a-cero'])
    const losing = { ...hand(strong, 0, byForce), scores: [20, 28] as [number, number] }
    expect(all([losing])).toEqual([])
    expect(all([losing, { ...hand(strong, 0, byForce), scores: [28, 28] }, { ...hand(strong, 0, byForce), scores: [0, 0], chicas: [1, 0] }])).toEqual([])
    expect(all([losing, { ...hand(strong, 0, byForce), scores: [29, 28] }])).toContain('vuelta-al-marcador')
  })

  it('una partida limpia pide varias manos y ningún fallo claro', () => {
    expect(all(Array(4).fill(hand(strong, 0, byForce)))).toEqual(['partida-limpia'])
    expect(all(Array(3).fill(hand(strong, 0, byForce)))).toEqual([])
    // Tirar las matas cuando ya no sirven de nada.
    const wasted = hand([['4-bastos', '4-oros', '4-copas'], ['7-copas', '7-oros', '1-espadas'], ['5-copas', '6-copas', '10-copas'], ['3-bastos', '3-oros', '3-copas']], 1, [play(1, '7-copas'), play(2, '5-copas'), play(3, '3-bastos'), play(0, '4-oros'), play(1, '7-oros'), play(2, '6-copas'), play(3, '3-oros'), play(0, '4-copas')])
    expect(all([...Array(4).fill(hand(strong, 0, byForce)), wasted])).not.toContain('partida-limpia')
  })

  it('al llegar un logro nuevo se cuenta lo que sigue archivado, una sola vez', async () => {
    const data = new Map<string, string>()
    const storage = new Storage({ read: (k) => data.get(k) ?? null, write: (k, v) => void data.set(k, v) })
    const game = { at: '2026-12-30T10:00:00Z', seed: 1, skills: ['maestro', 'maestro', 'maestro'], rules: DEFAULT_RULES, won: true, scores: [0, 0], chicas: [2, 0], hands: [hand(weak, 0, fold)] } satisfies ArchivedGame
    storage.set('games', [game, { ...game, abandoned: true }, { ...game, hands: [{ ...game.hands[0], events: [play(3, '4-bastos')] }] }])
    storage.set('feats', { farol: 7 })
    await catchUp(storage, () => Promise.resolve())
    expect(storage.get('feats')).toMatchObject({ farol: 7, remontada: 0 })
    storage.set('feats', {})
    await catchUp(storage, () => Promise.resolve())
    expect(storage.get('feats').farol).toBe(1)
    expect(storage.get('records').hand).toBe(1)
    const before = storage.get('feats')
    await catchUp(storage, () => Promise.reject(new Error('no debe volver a contar')))
    expect(storage.get('feats')).toBe(before)
  })

  it('la mano más cara solo sube', () => {
    expect(recordMarks(NO_RECORDS, DEFAULT_RULES, [hand(strong, 0, byForce)], 0).hand).toBe(1)
    expect(recordMarks({ hand: 9 }, DEFAULT_RULES, [hand(strong, 0, byForce)], 0).hand).toBe(9)
  })

  it('los niveles suben y avisan una sola vez', () => {
    for (const id of FEAT_IDS) expect(FEATS[id].levels).toEqual([...FEATS[id].levels].sort((a, b) => a - b))
    expect([0, 1, 4, 5, 99].map((n) => levelOf('farol', n))).toEqual([0, 1, 1, 2, 3])
    expect(levelUps({ farol: 4 }, { farol: 5 })).toEqual([{ id: 'farol', level: 2 }])
    expect(levelUps({ farol: 5 }, { farol: 6 })).toEqual([])
  })
})

describe('logros fuera de la mesa', () => {
  const match = (id: string, points: number, extra: Partial<Match> = {}): Match => ({ id, startedAt: '2026-12-30T10:00:00Z', finishedAt: null, names: ['A', 'B'], target: 30, chicasToWin: 1, event: '', entries: [{ team: 0, points }], ...extra })
  it('una partida física cuenta al acabar, y un torneo, con sus partidas', () => {
    expect(recordScored(NO_DEEDS, match('a', 12), [])).toBe(NO_DEEDS)
    expect(recordScored(NO_DEEDS, match('a', 30, { teaching: true }), [])).toEqual({ ...NO_DEEDS, scored: 1, taught: 1 })
    expect(deedsFrom([match('a', 30, { event: 'Agosto' }), match('b', 30), match('c', 30, { event: 'Agosto' })])).toEqual({ ...NO_DEEDS, scored: 3, tournament: 2 })
  })
})

it('dominar un escenario pide ganar en todas sus variantes', () => {
  expect(placeFeats({}, { bar: 5, 'bar-fiestas': 6, 'bar-quintos': 7, olivar: 9 })).toMatchObject({ 'lugar-bar': 5, 'lugar-olivar': 0 })
  const after = placeFeats({ farol: 2 }, { olivar: 9, 'olivar-flor': 2, 'olivar-vareo': 1 })
  expect(after).toMatchObject({ farol: 2, 'lugar-olivar': 1 })
  expect(placeFeats({ 'lugar-olivar': 5 }, { olivar: 9 }), 'estrenar una variante no quita niveles').toMatchObject({ 'lugar-olivar': 5 })
  expect(levelUps({}, { 'lugar-olivar': 1 })).toEqual([{ id: 'lugar-olivar', level: 1 }])
  for (const id of PLACE_IDS) expect(FEAT_IDS.filter((f) => featOf(f).place === id), id).toHaveLength(1)
})
