import { describe, expect, it } from 'vitest'
import { judge, sameSkill } from '../ai'
import { CANTOS } from '../content/cantos'
import { DEFAULT_RULES, FORMATS, openHand, viewFor, type CardId, type GameState } from '../engine'
import { LocalTable } from '../table'
import { archiveGame, type ArchivedGame } from './archive'
import { replayHand, type HandLog } from './log'
import { addGrades, gradeHand, judgeHand, judgeStep } from './review'

const calls = CANTOS.comun.bets.map((b) => b.call)
const skills = sameSkill('parroquiano')

/** Juega hasta el final; `reload` simula cerrar y abrir la app cada cierto tiempo. */
function playOut(seed: number, reload = false, rules: object = FORMATS.rapida): { state: GameState; hands: readonly HandLog[] } {
  let t = new LocalTable({ calls, skills, seed, rules })
  t.send({ type: 'look', at: 2 })
  for (let i = 0; i < 60000 && t.getSnapshot().view.phase !== 'fin-partida'; i++) {
    t.tick(200)
    const { view, canAct } = t.getSnapshot()
    if (view.phase === 'fin-mano' || view.phase === 'fin-chica') t.send({ type: 'deal' })
    else if (view.legal.alVer) t.send({ type: 'al-ver', play: true })
    else if (view.legal.answer) t.send(i % 2 ? { type: 'delegate' } : { type: 'answer', answer: 'quiero' })
    else if (view.legal.play && canAct) t.send({ type: 'play', card: view.cards[0] })
    if (reload && i % 40 === 0) t = new LocalTable({ calls, skills, seed: seed + i, resume: JSON.parse(JSON.stringify(t.save())), log: JSON.parse(JSON.stringify(t.log())) })
  }
  return { state: t.save(), hands: t.log() }
}

describe('registro de la partida', () => {
  it.each([[1, false], [2, true], [3, true]])('reconstruye cada mano tal como acabó (semilla %i, recargas %s)', (seed, reload) => {
    const { state, hands } = playOut(seed, reload)
    expect(hands.map((h) => h.handNumber)).toEqual(Array.from({ length: state.handNumber }, (_, i) => i + 1))
    const ends = hands.map((h) => replayHand(state.rules, h).at(-1)!.after)
    ends.slice(0, -1).forEach((end, i) => {
      expect(end.phase).toBe('fin-mano')
      expect(end.scores).toEqual(hands[i + 1].scores)
    })
    expect({ ...ends.at(-1), rng: 0 }).toEqual({ ...state, rng: 0 })
  })

  it('anota las señas y quién las vio', () => {
    const events = [1, 2, 3, 4].flatMap((seed) => playOut(seed).hands.flatMap((h) => h.events))
    const senas = events.filter((e) => e.type === 'sena')
    expect(senas.some((e) => e.seat === 2 && e.seenBy.includes(0))).toBe(true)
    // Solo se miraba al compañero: las de los rivales no se vieron.
    expect(senas.filter((e) => e.seat % 2 === 1).every((e) => !e.seenBy.includes(0))).toBe(true)
  })

  it('una partida guardada sin registro empieza a anotarse en la mano siguiente', () => {
    const t = new LocalTable({ calls, skills, seed: 5 })
    for (let i = 0; i < 200 && t.save().hand.rounds[0].plays.length === 0; i++) {
      t.tick(200)
      if (t.getSnapshot().view.legal.play) t.send({ type: 'play', card: t.getSnapshot().view.cards[0] })
    }
    expect(new LocalTable({ calls, skills, seed: 5, resume: t.save() }).log()).toEqual([])
  })
})

const start = (cards: CardId[][], scores: [number, number] = [0, 0]) => openHand({ rules: DEFAULT_RULES, scores, chicas: [0, 0], handNumber: 1, mano: 0, cards })

describe('valoración de decisiones', () => {
  const strong: CardId[][] = [['4-bastos', '7-copas', '4-oros'], ['5-oros', '6-oros', '10-oros'], ['5-copas', '6-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']]
  const weak: CardId[][] = [['4-oros', '4-copas', '5-oros'], ['3-oros', '3-copas', '10-oros'], ['6-copas', '5-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']]
  const facing = (cards: CardId[][]) => {
    const s = start(cards)
    return viewFor({ ...s, phase: 'responder', hand: { ...s.hand, turn: 1, lastRaiser: 1, pending: { level: 1, by: 1 } } }, 0)
  }

  it('rechazar con la mejor mano es un error, y querer con la peor también', () => {
    expect(judge(facing(strong), [], { type: 'answer', seat: 0, answer: 'no-quiero' })).toMatchObject({ level: 'error', best: { answer: 'quiero' } })
    expect(judge(facing(strong), [], { type: 'answer', seat: 0, answer: 'quiero' }).level).toBe('buena')
    expect(judge(facing(weak), [], { type: 'answer', seat: 0, answer: 'quiero' })).toMatchObject({ best: { answer: 'no-quiero' } })
    expect(judge(facing(weak), [], { type: 'answer', seat: 0, answer: 'no-quiero' }).level).toBe('buena')
  })

  it('apostar sin cartas es un farol, no un error', () => {
    expect(judge(viewFor(start(weak), 0), [], { type: 'bet', seat: 0 }).level).toBe('farol')
    expect(judge(viewFor(start(strong), 0), [], { type: 'bet', seat: 0 }).level).toBe('buena')
  })

  it('la última carta no se juzga', () => {
    const s = start([['4-bastos'], ['5-oros'], ['5-copas'], ['5-bastos']])
    expect(judge(viewFor(s, 0), [], { type: 'play', seat: 0, card: '4-bastos' }).level).toBe('forzada')
  })

  it('no mira las cartas ajenas: con la misma información da la misma nota', () => {
    const swap = [strong[0], strong[3], strong[2], strong[1]]
    const play = { type: 'play', seat: 0, card: '4-oros' } as const
    expect(judge(viewFor(start(strong), 0), [], play)).toEqual(judge(viewFor(start(swap), 0), [], play))
  })

  it('seguir la consigna del compañero no se penaliza', () => {
    const log: HandLog = { scores: [0, 0], chicas: [0, 0], handNumber: 1, mano: 0, cards: strong, events: [{ type: 'say', seat: 2, speech: 'ven-a-mi' }, { type: 'play', seat: 0, card: '4-oros' }] }
    expect(judgeStep(replayHand(DEFAULT_RULES, log), 2, 0)).toMatchObject({ level: 'buena', obeyed: true })
  })

  it('solo valora las decisiones propias', () => {
    const { state, hands } = playOut(1)
    const steps = replayHand(state.rules, hands[0])
    judgeHand(steps, 0).forEach((j, i) => { if (j) expect(steps[i].event!.seat).toBe(0) })
  })

  it('jugar sin pensar deja fallos que repasar', () => {
    let grade = { decisions: 0, good: 0 }
    for (let seed = 1; seed <= 6; seed++) {
      const { state, hands } = playOut(seed)
      for (const h of hands) grade = addGrades(grade, gradeHand(state.rules, h, 0))
    }
    expect(grade.good).toBeLessThan(grade.decisions)
  })
})

describe('archivo', () => {
  const { state, hands } = playOut(1)
  const game: ArchivedGame = { at: '2026-12-30T10:00:00.000Z', seed: 1, skills, rules: state.rules, won: true, scores: state.scores, chicas: state.chicas, hands }

  it('guarda las últimas y no crece sin límite', () => {
    let games: ArchivedGame[] = []
    for (let i = 0; i < 60; i++) games = archiveGame(games, { ...game, seed: i })
    expect(games).toHaveLength(50)
    expect(games[0].seed).toBe(59)
    const huge = { ...game, hands: Array.from({ length: 700 }, () => hands[0]) }
    for (let i = 0; i < 20; i++) games = archiveGame(games, huge)
    expect(JSON.stringify(games).length).toBeLessThan(2_100_000)
  })

  it('no guarda partidas sin nada que repasar', () => {
    expect(archiveGame([], { ...game, hands: [] })).toEqual([])
  })
})
