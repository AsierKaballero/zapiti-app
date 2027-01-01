import { variantsOf, type PlaceId, type PlaceWins } from '../content/places'
import { isHonest, MAX_BET, partnerOf, strength, teamOf, type RuleSet, type Seat } from '../engine'
import { replayHand, type HandLog, type LogEvent, type Step } from '../history/log'
import { betsOf, wasBluff, wasTimelyFold } from '../history/moment'
import { isMistake, judgeHand } from '../history/review'

/** Una partida terminada, mano a mano. */
interface Played { hands: readonly (readonly Step[])[]; me: Seat; won: boolean }

/** Apartados de la pantalla de logros, en orden. Las hazañas son de un solo nivel. */
export const FEAT_GROUPS = ['jugadas', 'senas', 'juicio', 'lugares', 'hazanas'] as const
export type FeatGroup = (typeof FEAT_GROUPS)[number]

interface Feat {
  group: FeatGroup
  /** Partidas en las que hay que lograrlo para llegar a cada nivel. */
  levels: readonly number[]
  /** Sorpresa: no se dice cómo se consigue hasta lograrlo. */
  hidden?: boolean
  /** Se mira en cada partida. Los de escenario no lo llevan: salen de la cuenta de victorias por sitio. */
  done: (game: Played) => boolean
  place?: PlaceId
}

/**
 * Dominar un escenario: su nivel lo dan las victorias en la variante en la que menos llevas, de modo que hay que
 * ganar en todas. Un escenario nuevo solo pide su fila en `FEATS` y su texto.
 */
const masterOf = (place: PlaceId): Feat => ({ group: 'lugares', levels: [1, 5, 15], place, done: () => false })

const last = (steps: readonly Step[]) => steps[steps.length - 1].after
const resultOf = (steps: readonly Step[]) => last(steps).hand.result
const wonBy = (steps: readonly Step[], me: Seat) => resultOf(steps)?.winner === teamOf(me)
const roundsOf = (steps: readonly Step[]) => last(steps).hand.rounds
type Sena = Extract<LogEvent, { type: 'sena' }>
const senasOf = (steps: readonly Step[]) => steps.flatMap(({ event, before }) => (event?.type === 'sena' ? [{ ...(event as Sena), honest: isHonest(event.sena, before.hand.cards[event.seat]) }] : []))
/** Fuerza de la mata más floja. */
const MATA = 11
/** Por debajo de esto no hay ases, doses, treses ni matas. */
const ACE = 8
/** Manos que hacen falta para que jugar sin errores tenga mérito. */
const ENOUGH_HANDS = 4

/** Un logro que se consigue en una sola mano y exige ganarla: no se premia una jugada que sale mal. */
const inWonHand = (test: (steps: readonly Step[], me: Seat) => boolean): Feat['done'] => ({ hands, me }) => hands.some((steps) => wonBy(steps, me) && test(steps, me))

/**
 * Logros por jugadas. Para añadir uno basta con ponerlo aquí y darle texto en `src/i18n/locales`:
 * la pantalla, los niveles, el guardado y el recuento de las partidas ya archivadas salen de esta tabla.
 * Se guardan por su nombre: no se renombran.
 */
export const FEATS = {
  farol: {
    group: 'jugadas', levels: [1, 5, 15],
    done: ({ hands, me, won }) => won && hands.some((steps) => {
      const bet = betsOf(steps).at(-1)
      return bet?.event?.seat === me && resultOf(steps)?.reason === 'no-quiero' && wonBy(steps, me) && wasBluff(bet, me)
    }),
  },
  // Las subidas se alternan y solo lo puede cantar una pareja: vale ganar la mano, lo cante quien lo cante.
  ahorrisi: { group: 'jugadas', levels: [1, 5, 10], done: inWonHand((steps) => betsOf(steps).some((s) => s.after.hand.pending?.level === MAX_BET)) },
  'mano-cara': { group: 'jugadas', levels: [1, 5, 15], done: inWonHand((steps) => resultOf(steps)!.points >= 12) },
  matamatas: {
    group: 'jugadas', levels: [1, 5, 15],
    done: inWonHand((steps, me) => roundsOf(steps).some(({ plays }) => plays.some((p) => p.seat === me && p.card === '4-bastos') && plays.some((p) => teamOf(p.seat) !== teamOf(me) && strength(p.card) >= MATA))),
  },
  'con-lo-puesto': { group: 'jugadas', levels: [1, 5, 20], done: inWonHand((steps, me) => resultOf(steps)!.reason === 'rondas' && steps[0].before.hand.cards[me].every((c) => strength(c) < ACE)) },
  remontada: {
    group: 'jugadas', levels: [1, 10, 30],
    done: inWonHand((steps, me) => { const first = roundsOf(steps)[0].winner; return first !== null && first !== 'tie' && first !== teamOf(me) }),
  },
  cazasenas: { group: 'senas', levels: [1, 10, 30], done: inWonHand((steps, me) => senasOf(steps).some((s) => teamOf(s.seat) !== teamOf(me) && s.seenBy.includes(me))) },
  'sena-a-salvo': {
    group: 'senas', levels: [1, 10, 30],
    done: inWonHand((steps, me) => {
      const mine = senasOf(steps).filter((s) => s.seat === me)
      return mine.some((s) => s.honest && s.seenBy.includes(partnerOf(me, steps[0].before.rules.players))) && !mine.some((s) => s.seenBy.some((by) => teamOf(by) !== teamOf(me)))
    }),
  },
  'buena-retirada': { group: 'juicio', levels: [1, 10, 30], done: ({ hands, me }) => hands.some((steps) => wasTimelyFold(steps, me)) },
  'partida-limpia': {
    group: 'juicio', levels: [1, 10, 30],
    done: ({ hands, me }) => hands.length >= ENOUGH_HANDS && !hands.some((steps) => judgeHand(steps, me).some(isMistake)),
  },
  'lugar-bar': masterOf('bar'),
  'lugar-olivar': masterOf('olivar'),
  'lugar-boiga': masterOf('boiga'),
  'lugar-campo': masterOf('campo'),
  'lugar-campanario': masterOf('campanario'),
  'lugar-ermita': masterOf('ermita'),
  'lugar-ayuntamiento': masterOf('ayuntamiento'),
  'ahorrisi-de-farol': { group: 'hazanas', levels: [1], done: inWonHand((steps, me) => betsOf(steps).some((s) => s.event!.seat === me && s.after.hand.pending?.level === MAX_BET && wasBluff(s, me))) },
  'vuelta-al-marcador': {
    group: 'hazanas', levels: [1],
    done: ({ hands, me }) => hands.some(([{ before }], i) => {
      const us = teamOf(me), chica = before.chicas[0] + before.chicas[1]
      if (before.scores[us] > 20 || before.scores[1 - us] < 28) return false
      const end = hands.slice(i).findLast(([s]) => s.before.chicas[0] + s.before.chicas[1] === chica)!
      return last(end).chicas[us] > before.chicas[us]
    }),
  },
  'ganar-al-ver': { group: 'hazanas', levels: [1], done: inWonHand((steps, me) => { const { scores, rules } = steps[0].before; return resultOf(steps)!.reason === 'rondas' && scores[teamOf(me)] === rules.chicaTarget - 1 }) },
  'tres-empates': { group: 'hazanas', levels: [1], hidden: true, done: inWonHand((steps) => roundsOf(steps).length === 3 && roundsOf(steps).every((r) => r.winner === 'tie')) },
  'a-cero': {
    group: 'hazanas', levels: [1], hidden: true,
    done: inWonHand((steps, me) => { const { scores, rules } = last(steps); return scores[teamOf(me)] === rules.chicaTarget && scores[1 - teamOf(me)] === 0 }),
  },
} satisfies Record<string, Feat>

export type FeatId = keyof typeof FEATS
export const FEAT_IDS = Object.keys(FEATS) as FeatId[]
export const featOf = (id: FeatId): Feat => FEATS[id]
/** En cuántas partidas se ha logrado cada uno. Sin anotar: aún no se ha buscado en las partidas archivadas. */
export type FeatState = Partial<Record<FeatId, number>>

export const levelOf = (id: FeatId, times = 0): number => FEATS[id].levels.filter((n) => times >= n).length

/** Lo logrado en una partida. Cada logro cuenta una vez por partida. */
export function featsIn(rules: RuleSet, log: readonly HandLog[], me: Seat, won: boolean): FeatId[] {
  const game: Played = { hands: log.map((h) => replayHand(rules, h)), me, won }
  return FEAT_IDS.filter((id) => FEATS[id].done(game))
}

export const addFeats = (state: FeatState, ids: readonly FeatId[]): FeatState => ids.reduce<FeatState>((s, id) => ({ ...s, [id]: (s[id] ?? 0) + 1 }), state)

export const recordFeats = (state: FeatState, rules: RuleSet, log: readonly HandLog[], me: Seat, won: boolean): FeatState => addFeats(state, featsIn(rules, log, me, won))

/** Pone al día los logros de escenario tras una victoria. Si un sitio estrena variantes, no se pierde lo ya ganado. */
export const placeFeats = (state: FeatState, wins: PlaceWins): FeatState =>
  FEAT_IDS.reduce<FeatState>((s, id) => { const { place } = featOf(id); return place ? { ...s, [id]: Math.max(s[id] ?? 0, Math.min(...variantsOf(place).map((v) => wins[v] ?? 0))) } : s }, state)

/** Los que han subido de nivel entre dos momentos. */
export const levelUps = (before: FeatState, after: FeatState): { id: FeatId; level: number }[] =>
  FEAT_IDS.map((id) => ({ id, level: levelOf(id, after[id]) })).filter(({ id, level }) => level > levelOf(id, before[id]))
