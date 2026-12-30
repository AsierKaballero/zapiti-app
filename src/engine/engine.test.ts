import { describe, expect, it } from 'vitest'
import {
  applyAction, arrayar, BETS, buildSenas, createGame, createRandom, DECK, DEFAULT_RULES, DEFAULT_SENA_SET, FORMATS, handWinner, HIERARCHY, honestSenas, IllegalAction,
  isLocked, legalActions, resolveRound, SENAS, stakeAt, strength, teamOf, viewFor, type CardId, type GameState, type Pair,
} from '.'

/** Mano preparada: abre el asiento 0. */
function setup(cards: CardId[][], scores: Pair<number> = [0, 0], phase: GameState['phase'] = 'jugar'): GameState {
  const g = createGame({ seed: 1 })
  return { ...g, scores, phase, hand: { ...g.hand, mano: 0, turn: 0, cards } }
}
const play = (s: GameState, ...cards: CardId[]) => cards.reduce((st, card) => applyAction(st, { type: 'play', seat: st.hand.turn, card }), s)

describe('cartas', () => {
  it('ordena las 40 cartas en 14 fuerzas', () => {
    expect(new Set(DECK).size).toBe(40)
    expect(HIERARCHY.flatMap((g) => g.cards)).toHaveLength(40)
    const order: CardId[] = ['4-bastos', '7-copas', '7-oros', '1-espadas', '3-oros', '2-oros', '1-oros', '12-oros', '11-oros', '10-oros', '7-bastos', '6-oros', '5-oros', '4-oros']
    expect(order.map(strength)).toEqual([14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
  })
})

describe('rondas', () => {
  it('gana la carta más alta', () => {
    expect(resolveRound([{ seat: 0, card: '3-oros' }, { seat: 1, card: '1-espadas' }, { seat: 2, card: '2-oros' }, { seat: 3, card: '4-oros' }])).toEqual({ winner: 1, bestSeat: 1 })
  })
  it('empatan dos parejas con la misma fuerza y abre el último que empató', () => {
    expect(resolveRound([{ seat: 0, card: '3-oros' }, { seat: 1, card: '3-copas' }, { seat: 2, card: '2-oros' }, { seat: 3, card: '4-oros' }])).toEqual({ winner: 'tie', bestSeat: 1 })
  })
  it('dos compañeros iguales no empatan', () => {
    expect(resolveRound([{ seat: 0, card: '3-oros' }, { seat: 1, card: '2-copas' }, { seat: 2, card: '3-copas' }, { seat: 3, card: '4-oros' }]).winner).toBe(0)
  })
})

describe('ganador de la mano', () => {
  const w = (...r: (0 | 1 | 'tie')[]) => handWinner(r, 1, DEFAULT_RULES)
  it('aplica la regla de primera ronda', () => {
    expect(w(0)).toBeNull()
    expect(w('tie')).toBeNull()
    expect(w(0, 0)).toBe(0)
    expect(w(0, 1)).toBeNull()
    expect(w(0, 'tie')).toBe(0)
    expect(w('tie', 1)).toBe(1)
    expect(w(0, 1, 'tie')).toBe(0)
    expect(w('tie', 'tie', 0)).toBe(0)
  })
  it('el triple empate es configurable', () => {
    expect(w('tie', 'tie', 'tie')).toBe(1)
    expect(handWinner(['tie', 'tie', 'tie'], 1, { ...DEFAULT_RULES, allTied: 'nadie' })).toBe('nadie')
  })
})

describe('mano', () => {
  const cards: CardId[][] = [['4-bastos', '7-copas', '4-oros'], ['3-oros', '2-oros', '5-oros'], ['6-oros', '5-copas', '4-copas'], ['12-oros', '11-oros', '10-oros']]
  it('termina 2–0 y suma un chino', () => {
    const s = play(setup(cards), '4-bastos', '5-oros', '4-copas', '10-oros', '7-copas', '2-oros', '5-copas', '11-oros')
    expect(s.phase).toBe('fin-mano')
    expect(s.scores).toEqual([1, 0])
    expect(s.hand.result).toEqual({ winner: 0, points: 1, reason: 'rondas' })
  })
  it('rota la mano hacia la derecha', () => {
    const s = play(setup(cards), '4-bastos', '5-oros', '4-copas', '10-oros', '7-copas', '2-oros', '5-copas', '11-oros')
    expect(applyAction(s, { type: 'deal' }).hand.mano).toBe(1)
  })
  it('rechaza jugadas ilegales', () => {
    const s = setup(cards)
    expect(() => applyAction(s, { type: 'play', seat: 1, card: '3-oros' })).toThrow(IllegalAction)
    expect(() => applyAction(s, { type: 'play', seat: 0, card: '3-oros' })).toThrow(IllegalAction)
    expect(() => applyAction(s, { type: 'deal' })).toThrow(IllegalAction)
  })
})

describe('apuestas', () => {
  const s = createGame({ seed: 4 })
  const me = s.hand.turn
  const rival = (me + 1) % 4
  const truco = applyAction(s, { type: 'bet', seat: me })

  it('un truco querido vale 3', () => {
    const q = applyAction(truco, { type: 'answer', seat: rival, answer: 'quiero' })
    expect(viewFor(q, 0).stake).toBe(3)
    expect(q.hand.turn).toBe(me)
    expect(legalActions(q, me).bet).toBe(false) // no puede subir dos veces seguidas
  })
  it('un truco rechazado da un chino a quien lo canta', () => {
    const n = applyAction(truco, { type: 'answer', seat: rival, answer: 'no-quiero' })
    expect(n.scores[teamOf(me)]).toBe(1)
  })
  it('rechazar una subida paga el escalón anterior', () => {
    const seis = applyAction(truco, { type: 'answer', seat: rival, answer: 'subir' })
    expect(legalActions(seis, me).answer).toBe(true)
    expect(applyAction(seis, { type: 'answer', seat: me, answer: 'no-quiero' }).scores[teamOf(rival)]).toBe(3)
  })
  it('la escalera acaba en 30', () => {
    let st = truco
    for (let i = 2; i < BETS.length; i++) st = applyAction(st, { type: 'answer', seat: i % 2 ? me : rival, answer: 'subir' })
    expect(BETS[st.hand.pending!.level]).toBe(30)
    const responder = st.hand.pending!.by === me ? rival : me
    expect(legalActions(st, responder).raise).toBe(false)
  })
})

describe('al ver', () => {
  const g = createGame({ seed: 9 })
  it('quien está al ver no apuesta y la mano vale 2', () => {
    const s = { ...g, scores: [29, 10] as Pair<number>, phase: 'jugar' as const, hand: { ...g.hand, turn: 0 } }
    expect(legalActions(s, 0).bet).toBe(false)
    expect(legalActions({ ...s, hand: { ...s.hand, turn: 1 } }, 1).bet).toBe(true)
    expect(stakeAt(s, 0)).toBe(2)
  })
  it('irse a casa cede 2 chinos', () => {
    const s = { ...g, scores: [29, 10] as Pair<number>, phase: 'al-ver' as const }
    expect(legalActions(s, 1).alVer).toBe(false)
    expect(applyAction(s, { type: 'al-ver', seat: 0, play: false }).scores).toEqual([29, 12])
  })
  it('a 29–28 se juega sin apuestas', () => {
    const s = { ...g, scores: [29, 28] as Pair<number>, phase: 'jugar' as const, hand: { ...g.hand, turn: 1 } }
    expect(isLocked(s)).toBe(true)
    expect(legalActions(s, 1).bet).toBe(false)
  })
})

describe('señas y monedas', () => {
  it('declara lo que lleva', () => {
    expect(honestSenas(['4-bastos', '3-oros', '3-copas'])).toEqual(['cuatro', 'tres'])
    expect(honestSenas(['12-oros', '7-bastos', '4-oros'])).toEqual(['nada'])
  })
  it('un juego de señas no puede repetir gestos', () => {
    expect(new Set(SENAS.map((s) => s.gestureId)).size).toBe(SENAS.length)
    expect(() => buildSenas({ ...DEFAULT_SENA_SET, pichi: 'guino' })).toThrow()
  })
  it('separa malos y buenos', () => {
    expect(arrayar(7)).toMatchObject({ count: 7, half: 'malos', coins: [[1, 1], [2]] })
    expect(arrayar(16)).toMatchObject({ count: 1, half: 'buenos' })
  })
  it('nunca usa más de cuatro monedas ni repite figura', () => {
    const figs = Array.from({ length: 14 }, (_, i) => arrayar(i + 1).coins)
    for (const f of figs) expect(f.flat().reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(4)
    expect(new Set(figs.map((f) => JSON.stringify(f))).size).toBe(14)
  })
})

describe('partidas al azar', () => {
  it.each([2, 4, 6] as const)('con %i jugadores siempre terminan y son deterministas', (players) => {
    for (let seed = 0; seed < 60; seed++) {
      const run = () => {
        const random = createRandom(seed + 1000)
        let s = createGame({ seed, rules: { players } })
        for (let i = 0; s.phase !== 'fin-partida'; i++) {
          if (i > 20000) throw new Error('No termina')
          s = randomStep(s, random)
          const dealt = [...s.hand.cards.flat(), ...s.hand.rounds.flatMap((r) => r.plays.map((p) => p.card))]
          if (new Set(dealt).size !== players * 3) throw new Error('Cartas perdidas o repetidas')
        }
        return s
      }
      const end = run()
      expect(Math.max(...end.chicas)).toBe(2)
      expect(run()).toEqual(end)
    }
  })
  it('la vista de un jugador no filtra cartas ajenas', () => {
    const s = createGame({ seed: 3 })
    const json = JSON.stringify(viewFor(s, 0))
    for (const c of s.hand.cards.slice(1).flat()) expect(json).not.toContain(`"${c}"`)
    expect(json).not.toContain('rng')
  })
})

function randomStep(s: GameState, random: () => number): GameState {
  if (s.phase === 'fin-mano' || s.phase === 'fin-chica') return applyAction(s, { type: 'deal' })
  const seats = s.hand.cards.map((_, i) => i)
  if (s.phase === 'al-ver') return applyAction(s, { type: 'al-ver', seat: seats.find((x) => legalActions(s, x).alVer)!, play: random() < 0.7 })
  if (s.phase === 'responder') {
    const seat = seats.find((x) => legalActions(s, x).answer)!
    const roll = random()
    return applyAction(s, { type: 'answer', seat, answer: roll < 0.3 && legalActions(s, seat).raise ? 'subir' : roll < 0.7 ? 'quiero' : 'no-quiero' })
  }
  const seat = s.hand.turn
  if (legalActions(s, seat).bet && random() < 0.15) return applyAction(s, { type: 'bet', seat })
  const hand = s.hand.cards[seat]
  return applyAction(s, { type: 'play', seat, card: hand[Math.floor(random() * hand.length)] })
}

describe('partida rápida', () => {
  /** Reparto número `hand` con ese marcador; abre el asiento 0. */
  const at = (hand: number, scores: Pair<number>): GameState => {
    const g = createGame({ seed: 3, rules: FORMATS.rapida })
    return { ...g, scores, handNumber: hand, phase: 'jugar', hand: { ...g.hand, mano: 0, turn: 0 } }
  }
  /** El asiento 0 canta y el rival no quiere: un chino para la pareja 0. */
  const winOne = (s: GameState) => applyAction(applyAction(s, { type: 'bet', seat: 0 }), { type: 'answer', seat: 1, answer: 'no-quiero' })

  it('reparte una vez cada jugador', () => {
    let s = createGame({ seed: 3, rules: FORMATS.rapida })
    const dealers = new Set<number>()
    for (let i = 0; i < 4; i++) { dealers.add(viewFor(s, 0).dealer); if (i < 3) s = applyAction({ ...s, phase: 'fin-mano' }, { type: 'deal' }) }
    expect(dealers.size).toBe(4)
  })
  it('termina al cuarto reparto y gana quien lleva más chinos', () => {
    expect(winOne(at(3, [5, 0])).phase).toBe('fin-mano')
    expect(winOne(at(4, [0, 0]))).toMatchObject({ phase: 'fin-partida', chicas: [1, 0] })
    // La última mano la gana la pareja 0, pero la partida es de la otra.
    expect(winOne(at(4, [2, 6]))).toMatchObject({ phase: 'fin-partida', chicas: [0, 1], scores: [3, 6] })
  })
  it('con empate se reparte otra mano', () => {
    const tied = winOne(at(4, [2, 3]))
    expect(tied.phase).toBe('fin-mano')
    expect(winOne({ ...at(5, [3, 3]) }).phase).toBe('fin-partida')
  })
  it('una partida guardada sin límite sigue siendo a chicas', () => {
    const old = { ...DEFAULT_RULES, handLimit: undefined } as unknown as typeof DEFAULT_RULES
    expect(winOne({ ...at(9, [5, 0]), rules: old }).phase).toBe('fin-mano')
  })
})
