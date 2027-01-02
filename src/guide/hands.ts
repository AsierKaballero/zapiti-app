import { NEUTRAL, sameSkill, type Style, type TableSkills } from '../ai'
import { DEFAULT_RULES, teamOf, type CardId, type GameState, type Pair, type RuleSet, type Seat, type SenaId } from '../engine'
import { replayHand, type HandLog, type LogEvent } from '../history/log'
import type { TableSnapshot } from '../table'

/** Botones de la mesa que se pueden esconder hasta que toca aprenderlos. */
export type ControlId = 'apuesta' | 'senas' | 'hablar' | 'consejo'
/** Dónde hay que tocar. */
export type Target = { card: CardId } | { seat: Seat } | { control: ControlId | 'quiero' } | { sena: SenaId }
/** Lo que se dice en cada momento de la mano. El texto está en los catálogos de idioma. */
export type LineId =
  | 'sales' | 'echan' | 'abres' | 'dos'
  | 'guarda' | 'abre-ella' | 'remata'
  | 'iguala' | 'aguanta' | 'tercera'
  | 'mira' | 'atenta' | 'lleva-el-cuatro' | 'suya' | 'ahora-tu'
  | 'dile' | 'haz-sena' | 'ya-lo-sabe' | 'el-cuatro'
  | 'canta' | 'deciden' | 'a-por-ellas'
  | 'te-cantan' | 'quiere' | 'por-tres'
/** `at`: por orden, el primero que esté a la vista es el que se señala. */
export interface Coach { line: LineId; at: readonly Target[] }

export type GuideHandId = 'cartas' | 'pareja' | 'empate' | 'leer' | 'sena' | 'truco' | 'querer'

/** Lo que mira el guía para saber por dónde va la mano: nada que el jugador no sepa. */
export interface Moment { snap: Pick<TableSnapshot, 'view' | 'gaze' | 'seen'>; events: readonly LogEvent[] }

/** Una mano preparada que enseña una sola cosa. */
export interface GuideHand {
  id: GuideHandId
  mano: Seat
  cards: readonly (readonly CardId[])[]
  /** Lo que ya ha pasado cuando te toca. */
  events: readonly LogEvent[]
  /** Botones que ya conoces, incluido el que se estrena. */
  controls: readonly ControlId[]
  coach: (m: Moment) => Coach
  /** Si hiciste lo que enseña, ganaras o no. */
  learnt: (events: readonly LogEvent[]) => boolean
}

const ME: Seat = 0, MATE: Seat = 2
const say = (line: LineId, ...at: Target[]): Coach => ({ line, at })
const has = ({ snap }: Moment, card: CardId) => snap.view.cards.includes(card)
const round = ({ snap }: Moment) => snap.view.rounds.length
/** Señala la primera carta que aún tengas. */
const cards = (m: Moment, ...wanted: CardId[]): Target[] => wanted.filter((c) => has(m, c)).map((card) => ({ card }))
/** Mientras juegan los demás: en la primera ronda, lo que se espera de tu compañera. */
const others = (m: Moment): Coach => say(round(m) === 1 ? 'suya' : 'dos')
const firstCard = (events: readonly LogEvent[]) => events.find((e) => e.type === 'play' && e.seat === ME)
const before = (events: readonly LogEvent[]) => { const at = events.indexOf(firstCard(events)!); return at < 0 ? events : events.slice(0, at) }
/** Si tu compañera te hizo esa seña y la viste. */
const read = (events: readonly LogEvent[], sena: SenaId) => events.some((e) => e.type === 'sena' && e.seat === MATE && e.sena === sena && e.seenBy.includes(ME))
const told = (events: readonly LogEvent[], sena: SenaId) => events.some((e) => e.type === 'sena' && e.seat === ME && e.sena === sena && e.seenBy.includes(MATE))

/**
 * Las manos, en orden: cada una añade una cosa a las anteriores. Están repartidas para que, siguiendo al guía,
 * se gane siempre, jueguen lo que jueguen los demás; `hands.test.ts` lo comprueba con todas las jugadas posibles.
 */
export const GUIDE: readonly GuideHand[] = [
  {
    id: 'cartas', mano: 0, controls: [], events: [],
    cards: [['4-bastos', '7-oros', '5-copas'], ['12-copas', '6-bastos', '3-espadas'], ['2-oros', '10-copas', '4-espadas'], ['11-oros', '7-bastos', '5-espadas']],
    coach: (m) => round(m) > 1 ? (has(m, '7-oros') ? say('abres', ...cards(m, '7-oros')) : say('dos', ...cards(m, '4-bastos')))
      : m.snap.view.cards.length < 3 ? say('echan') : say('sales', { card: '4-bastos' }),
    learnt: () => true,
  },
  {
    id: 'pareja', mano: 1, controls: [],
    cards: [['7-oros', '3-bastos', '4-copas'], ['12-oros', '10-copas', '5-bastos'], ['7-copas', '6-oros', '10-espadas'], ['6-espadas', '11-bastos', '2-bastos']],
    events: [{ type: 'play', seat: 1, card: '12-oros' }, { type: 'play', seat: 2, card: '7-copas' }, { type: 'play', seat: 3, card: '6-espadas' }],
    coach: (m) => m.snap.view.cards.length === 3 ? say('guarda', { card: '4-copas' })
      : m.snap.view.legal.play ? say(has(m, '7-oros') ? 'remata' : 'ahora-tu', ...cards(m, '7-oros', '3-bastos')) : round(m) === 2 && m.snap.view.cards.length === 2 ? say('abre-ella') : say('dos'),
    learnt: (events) => { const e = firstCard(events); return e?.type === 'play' && e.card === '4-copas' },
  },
  {
    id: 'empate', mano: 2, controls: [],
    cards: [['5-oros', '3-oros', '6-bastos'], ['7-bastos', '11-copas', '5-espadas'], ['1-espadas', '10-bastos', '6-oros'], ['12-copas', '3-copas', '12-espadas']],
    events: [
      { type: 'play', seat: 2, card: '1-espadas' }, { type: 'play', seat: 3, card: '12-copas' }, { type: 'play', seat: 0, card: '5-oros' }, { type: 'play', seat: 1, card: '7-bastos' },
      { type: 'play', seat: 2, card: '10-bastos' }, { type: 'play', seat: 3, card: '3-copas' },
    ],
    coach: (m) => round(m) > 2 ? say('tercera', ...cards(m, '3-oros')) : m.snap.view.cards.length < 2 ? say('aguanta') : say('iguala', { card: '3-oros' }),
    // El 3 solo sale en la segunda si se hace caso: si no, queda para la tercera.
    learnt: (events) => { const mine = events.filter((e) => e.type === 'play' && e.seat === ME); return mine[1]?.type === 'play' && mine[1].card === '3-oros' },
  },
  {
    id: 'leer', mano: 0, controls: [], events: [],
    cards: [['7-oros', '1-espadas', '4-oros'], ['12-bastos', '1-copas', '11-oros'], ['4-bastos', '4-copas', '5-oros'], ['2-copas', '11-espadas', '6-espadas']],
    coach: (m) => {
      if (m.snap.view.cards.length < 3) return m.snap.view.legal.play ? say('ahora-tu', ...cards(m, '7-oros', '1-espadas')) : others(m)
      if (read(m.events, 'cuatro')) return say('lleva-el-cuatro', { card: '4-oros' })
      return m.snap.gaze === MATE ? say('atenta') : say('mira', { seat: MATE })
    },
    learnt: (events) => read(before(events), 'cuatro'),
  },
  {
    id: 'sena', mano: 0, controls: ['senas'], events: [],
    cards: [['4-bastos', '3-copas', '6-espadas'], ['11-oros', '2-espadas', '12-oros'], ['7-oros', '4-copas', '4-oros'], ['12-espadas', '1-copas', '7-bastos']],
    coach: (m) => {
      if (m.snap.view.cards.length < 3) return m.snap.view.legal.play ? say(has(m, '4-bastos') ? 'el-cuatro' : 'ahora-tu', ...cards(m, '4-bastos', '3-copas')) : others(m)
      if (told(m.events, 'cuatro')) return say('ya-lo-sabe', { card: '6-espadas' })
      return m.snap.gaze === MATE ? say('haz-sena', { sena: 'cuatro' }, { control: 'senas' }) : say('dile', { seat: MATE })
    },
    learnt: (events) => told(before(events), 'cuatro'),
  },
  {
    id: 'truco', mano: 0, controls: ['senas', 'apuesta'], events: [],
    cards: [['4-bastos', '7-copas', '5-oros'], ['3-oros', '2-bastos', '12-oros'], ['1-oros', '10-espadas', '6-copas'], ['3-espadas', '1-espadas', '11-copas']],
    coach: (m) => m.snap.view.pending ? say('deciden')
      : m.snap.view.bet ? say('a-por-ellas', ...cards(m, '4-bastos', '7-copas')) : say('canta', { control: 'apuesta' }),
    learnt: (events) => events.some((e) => e.type === 'bet' && e.seat === ME),
  },
  {
    id: 'querer', mano: 3, controls: ['senas', 'apuesta'],
    cards: [['7-oros', '3-bastos', '6-copas'], ['1-oros', '11-espadas', '7-espadas'], ['7-copas', '10-bastos', '4-espadas'], ['12-copas', '2-espadas', '5-bastos']],
    events: [{ type: 'bet', seat: 3 }],
    coach: (m) => {
      if (!m.snap.view.legal.answer) return say('por-tres', ...cards(m, '7-oros', '3-bastos'))
      if (read(m.events, 'copas')) return say('quiere', { control: 'quiero' })
      return m.snap.gaze === MATE ? say('atenta') : say('te-cantan', { seat: MATE })
    },
    learnt: (events) => events.some((e) => e.type === 'answer' && teamOf(e.seat) === teamOf(ME) && e.answer !== 'no-quiero'),
  },
]

export const GUIDE_RULES: RuleSet = { ...DEFAULT_RULES, chicasToWin: 1 }
/** Aprendices: señas lentas, con su nombre escrito y a los que basta un toque para hacerles una. */
export const GUIDE_SKILLS: TableSkills = sameSkill('aprendiz')
/** Nadie apuesta ni engaña por su cuenta: en cada mano solo pasa lo que se está aprendiendo. */
const CALM: Style = { ...NEUTRAL, bold: 0, raise: 0, bluff: 0, tricks: 0, talk: 0 }
/** La pareja no se despista al jugar; los rivales aceptan casi todo, para que se vea qué pasa después. */
export const GUIDE_STYLES: readonly [Style, Style, Style] = [{ ...CALM, nerve: 0.3 }, { ...CALM, slip: -0.3, eye: 0.6 }, { ...CALM, nerve: 0.3 }]

export const guideLog = ({ mano, cards, events }: GuideHand, index: number, scores: Pair<number>): HandLog =>
  ({ scores, chicas: [0, 0], handNumber: index + 1, mano, cards: cards.map((c) => [...c]), events })
export const guideState = (log: HandLog): GameState => replayHand(GUIDE_RULES, log).at(-1)!.after

/** Por dónde va la primera partida. */
export interface GuideState {
  /** Mano que toca: las anteriores están jugadas. */
  next: number
  scores: Pair<number>
}
export const NO_GUIDE: GuideState = { next: 0, scores: [0, 0] }
export const isGuideDone = (s: GuideState): boolean => s.next >= GUIDE.length
/** Apunta una mano: solo cuenta si es la que toca. */
export const passHand = (s: GuideState, index: number, scores: Pair<number>): GuideState => (index === s.next ? { next: index + 1, scores } : s)
