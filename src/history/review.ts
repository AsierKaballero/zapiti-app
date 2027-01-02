import { judge, type Judgement, type Phrase, type SeenSena } from '../ai'
import { partnerOf, viewFor, type RuleSet, type Seat, type SeatAction } from '../engine'
import { isPlayed, replayHand, type HandLog, type Step } from './log'

/** Decisiones con alternativa y cuántas fueron buenas. */
export interface Grade { decisions: number; good: number }

const isAction = (step: Step): step is Step & { event: SeatAction } => step.event !== null && isPlayed(step.event)

/** Si en ese paso decidió `seat`. */
export const isDecision = (step: Step, seat: Seat): step is Step & { event: SeatAction } => isAction(step) && step.event.seat === seat

/**
 * Valora la decisión de un paso, o la que se habría podido tomar en su lugar.
 * Solo usa lo que ese asiento sabía entonces: su vista, las señas que vio y lo que oyó.
 */
export function judgeStep(steps: readonly Step[], at: number, seat: Seat, instead?: SeatAction): Judgement | null {
  const step = steps[at]
  if (!isDecision(step, seat)) return null
  const view = viewFor(step.before, seat)
  const senas: SeenSena[] = []
  let phrase: Phrase | null = null
  for (const { event, before } of steps.slice(0, at)) {
    if (event?.type === 'sena' && event.seat !== seat && event.seenBy.includes(seat) && !senas.some((s) => s.from === event.seat && s.sena === event.sena)) senas.push({ from: event.seat, sena: event.sena })
    // Lo que tú ves con tus ojos pesa más que lo que te cuentan.
    if (event?.type === 'aviso' && event.seat === partnerOf(seat, view.rules.players) && !senas.some((s) => s.from === event.about.from && s.sena === event.about.sena)) senas.push({ ...event.about, told: true })
    // Una consigna solo vale para la ronda en que se dice.
    if (event?.type === 'say' && event.speech !== 'quieres' && event.seat === partnerOf(seat, view.rules.players) && before.hand.rounds.length === view.rounds.length) phrase = event.speech
  }
  return judge(view, senas, instead ?? step.event, phrase)
}

/** Valorar cuesta: cada mano se valora una vez por asiento. */
const judged = new WeakMap<readonly Step[], (Judgement | null)[][]>()

/** Valoración de cada paso de la mano; `null` donde no decidió `seat`. */
export function judgeHand(steps: readonly Step[], seat: Seat): (Judgement | null)[] {
  const known = judged.get(steps) ?? []
  judged.set(steps, known)
  return (known[seat] ??= steps.map((_, i) => judgeStep(steps, i, seat)))
}

export const isMistake = (j: Judgement | null): boolean => j?.level === 'mejorable' || j?.level === 'error'

export function gradeHand(rules: RuleSet, hand: HandLog, seat: Seat): Grade {
  const judged = judgeHand(replayHand(rules, hand), seat).filter((j) => j !== null && j.level !== 'forzada')
  return { decisions: judged.length, good: judged.filter((j) => !isMistake(j)).length }
}

export const addGrades = (a: Grade, b: Grade): Grade => ({ decisions: a.decisions + b.decisions, good: a.good + b.good })
