/** Textos del historial y del repaso, juntos para poder traducirlos. */
const inTen = (p: number) => `${Math.round(p * 10)} de cada 10`
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export const REVIEW = {
  title: 'Historial',
  lead: 'Repasa cada mano paso a paso. Donde había una jugada mejor, puedes volver a intentarlo.',
  empty: 'Aquí aparecerán las partidas que termines, con todas sus manos.', play: 'Jugar una partida',
  won: 'Ganada', lost: 'Perdida', abandoned: 'Abandonada',
  hands: (n: number) => `${n} ${n === 1 ? 'mano' : 'manos'}`,
  record: (won: number, total: number) => `${won} ganadas de ${total}`,
  accuracy: 'buenas decisiones', accuracyOf: (percent: number) => `${percent} % de aciertos`,
  progress: (now: number, before: number) => `${now} % en tus últimas 5 partidas; ${before} % en las 5 anteriores.`,
  note: 'Cada decisión se valora con lo que sabías entonces: tus cartas, lo jugado y las señas que viste. Es una estimación, no la única forma de jugar. Se guardan las 50 últimas partidas en este dispositivo.',
  missing: 'No se puede repasar', missingBody: 'Esta partida ya no está guardada o es de una versión anterior.', toList: 'Ver el historial',

  hand: (n: number, total: number) => `Mano ${n} de ${total}`,
  handChip: (n: number, us: boolean | null, mistake: boolean) => `Mano ${n}: ${us === null ? 'sin ganador' : us ? 'nuestra' : 'suya'}${mistake ? ', con algo que mejorar' : ''}`,
  showAll: 'Ver cartas', hideAll: 'Tapar cartas',
  us: 'Nosotros', them: 'Ellos', stake: 'Vale', cards: (n: number) => `${n} cartas`,
  prev: 'Paso anterior', next: 'Siguiente', nextHand: 'Mano siguiente', finish: 'Terminar', nextMistake: 'Siguiente fallo', noMistakes: 'Sin más fallos',

  /** Qué ha pasado. `who` es `null` cuando fuiste tú. */
  event: {
    deal: (who: string | null) => (who ? `Se reparte. La mano es ${who}.` : 'Se reparte. Eres mano.'),
    play: (who: string | null, card: string) => (who ? `${who} juega ${card}.` : `Juegas ${card}.`),
    round: { us: 'Ronda para vosotros.', them: 'Ronda para ellos.', tie: 'Ronda empatada.' },
    bet: (who: string | null, bet: string) => (who ? `${who} canta ${bet.toLowerCase()}.` : `Cantas ${bet.toLowerCase()}.`),
    quiero: (who: string | null) => (who ? `${who} quiere.` : 'Quieres.'),
    'no-quiero': (who: string | null) => (who ? `${who} no quiere.` : 'No quieres.'),
    subir: (who: string | null, bet: string) => (who ? `${who} sube: ${bet.toLowerCase()}.` : `Subes: ${bet.toLowerCase()}.`),
    alVerPlay: (who: string | null) => (who ? `${who} decide jugar al ver.` : 'Decides jugar al ver.'),
    alVerFold: (who: string | null) => (who ? `${who} decide irse a casa.` : 'Decides irte a casa.'),
    say: (who: string | null, text: string) => (who ? `${who} dice: ${text}` : `Dices: ${text}`),
    sena: (who: string | null, card: string) => (who ? `${who} hace una seña: ${card.toLowerCase()}.` : `Haces una seña: ${card.toLowerCase()}.`),
    senaMissed: (who: string) => `${who} hace una seña y no la ves.`,
    senaFalse: 'Era falsa.',
    seenBy: (names: readonly string[]) => (names.length ? `La ${names.length > 1 ? 'ven' : 've'} ${names.join(' y ')}.` : 'No la ve nadie.'),
    you: 'tú',
    end: (us: boolean | null, points: number) => (us === null ? 'La mano no suma para nadie.' : `${points} ${points === 1 ? 'chino' : 'chinos'} para ${us ? 'vosotros' : 'ellos'}.`),
  },

  level: { buena: 'Buena decisión', mejorable: 'Había algo mejor', error: 'Fallo claro', farol: 'Farol', forzada: 'Sin alternativa' },
  obeyed: 'Seguiste la consigna de tu compañero.',
  chance: (p: number) => `Así ganabais la mano unas ${inTen(p)} veces.`,
  betterCard: (best: string, bestP: number, mine: string, mineP: number) => `${cap(best)} ganaba unas ${inTen(bestP)} veces; ${mine}, ${Math.round(mineP * 10)}.`,
  threshold: (p: number, needed: number) => `Con lo que sabías ganabais unas ${inTen(p)} veces. Compensaba seguir a partir de ${Math.max(1, Math.round(needed * 10))}.`,
  bluff: (p: number) => `Si te querían, ganabais unas ${inTen(p)} veces. Sirve si no abusas.`,
  couldBet: (bet: string) => `Además, con esta mano podías cantar ${bet.toLowerCase()}.`,

  question: '¿Qué harías ahora?', questionHint: 'En la partida elegiste algo mejorable.',
  reveal: 'Ver la respuesta', right: '¡Eso es!', stillWrong: 'Tampoco es lo mejor. Prueba otra vez.',
  inGame: (what: string) => `En la partida: ${what}`,
  quiero: 'Quiero', noQuiero: 'No quiero', alVerPlay: 'Jugar', alVerFold: 'Irse a casa',
}
