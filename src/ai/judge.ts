import { BETS, createRandom, stakeAt, strength, type PlayerView, type SeatAction } from '../engine'
import { betPays, RAISED_RANGE, valueOf, type Phrase } from './decide'
import { estimate, winChance, type Knowledge, type SeenSena } from './estimate'
import { SKILLS } from './skill'

/**
 * `forzada`: no había alternativa. `farol`: apuesta con pocas opciones de ganar;
 * es una táctica, no un fallo.
 */
export type Level = 'buena' | 'mejorable' | 'error' | 'farol' | 'forzada'

export interface Judgement {
  level: Level
  /** Lo que habría hecho el consejero. */
  best: SeatAction
  /** Probabilidad de ganar la mano con lo que se eligió. */
  chance: number
  /** Probabilidad de ganar la mano con `best`. */
  bestChance: number
  /** Probabilidad a partir de la cual compensa querer o jugar al ver. */
  needed?: number
  /** Siguió la consigna de su compañero. */
  obeyed?: boolean
  /** La mano era lo bastante buena para cantar y no se cantó. */
  couldBet?: boolean
}

const SIMULATIONS = 500
/** Ventaja perdida, en probabilidad de ganar la mano. Por debajo de la primera, es cuestión de gustos. */
const SLIP = 0.1
const BLUNDER = 0.25

const levelOf = (loss: number): Level => (loss < SLIP ? 'buena' : loss < BLUNDER ? 'mejorable' : 'error')

/** Valora una decisión con lo que el jugador sabía al tomarla. No depende de cómo acabó la mano. */
export function judge(view: PlayerView, senas: readonly SeenSena[], action: SeatAction, phrase: Phrase | null = null): Judgement {
  const { rivalTrust, betRead, betAt } = SKILLS.maestro
  const k: Knowledge = { view, senas, rivalTrust, betRead }
  const { seat } = view
  // Semilla fija por decisión: la misma jugada recibe siempre la misma nota.
  const random = createRandom(view.handNumber * 101 + view.rounds.flatMap((r) => r.plays).length)

  if (action.type === 'play') {
    const chances = estimate(k, SIMULATIONS, random)
    // Las cartas de igual fuerza valen lo mismo y `estimate` solo devuelve una.
    const chance = [...chances].find(([c]) => strength(c) === strength(action.card))![1]
    const top = Math.max(...chances.values())
    const [bestCard, bestChance] = [...chances].filter(([, p]) => p >= top - 0.015).sort(([a], [b]) => strength(a) - strength(b))[0]
    const couldBet = view.legal.bet && top > betAt && betPays(k, top)
    if (chances.size === 1) return { level: 'forzada', best: action, chance, bestChance: chance, couldBet }
    const powers = view.cards.map(strength)
    const obeyed = (phrase === 'ven-a-mi' && strength(action.card) === Math.min(...powers)) || (phrase === 'mata' && strength(action.card) === Math.max(...powers))
    const level = obeyed ? 'buena' : levelOf(top - chance)
    return { level, best: level === 'buena' ? action : { type: 'play', seat, card: bestCard }, chance, bestChance, obeyed, couldBet }
  }

  const raw = winChance(k, SIMULATIONS, random)
  if (action.type === 'bet') return { level: raw < 0.5 ? 'farol' : 'buena', best: action, chance: raw, bestChance: raw }

  // Quien canta suele llevar algo: se descuenta, igual que hacen los bots.
  const chance = action.type === 'answer' ? Math.max(0, raw - RAISED_RANGE) : raw
  const { stake, fold } = action.type === 'answer'
    ? { stake: BETS[view.pending!.level], fold: stakeAt(view, view.pending!.level - 1) }
    : { stake: view.stake, fold: view.rules.alVerFold }
  if (action.type === 'answer' && action.answer === 'subir') return { level: chance < 0.5 ? 'farol' : 'buena', best: action, chance, bestChance: chance }
  // Punto de equilibrio: la probabilidad con la que da igual seguir que ceder.
  const [lose, win, leave] = [valueOf(k, 0, stake), valueOf(k, 1, stake), valueOf(k, 0, fold)]
  const needed = win === lose ? 0 : Math.max(0, (leave - lose) / (win - lose))
  const stay = chance >= needed
  const stayed = action.type === 'answer' ? action.answer === 'quiero' : action.play
  const level = stay === stayed ? 'buena' : levelOf(Math.abs(chance - needed))
  const best: SeatAction = level === 'buena' ? action : action.type === 'answer' ? { type: 'answer', seat, answer: stay ? 'quiero' : 'no-quiero' } : { type: 'al-ver', seat, play: stay }
  return { level, best, chance, bestChance: chance, needed }
}
