/** Lo que se hace en la mesa sin que cuente para el juego: se dice, se gesticula o se convida. */
export type ExpressionKind = 'frase' | 'gesto' | 'convite'

interface Expression {
  kind: ExpressionKind
  /** Con qué contestan: tu compañero y los rivales. Se elige una. */
  friend: readonly string[]
  rival: readonly string[]
}

/**
 * Todo lo que se puede expresar. Para añadir algo basta una fila aquí y sus textos; su movimiento en 3D
 * va en `escena/reacciones.ts`, el objeto en `escena/convites.ts` y, si hay que ganarlo, `content/expressions.ts`.
 * Ninguna frase habla de las cartas: para eso están las señas y las consignas.
 */
const TABLE = {
  gracias: { kind: 'frase', friend: ['saludo'], rival: ['saludo'] },
  animo: { kind: 'frase', friend: ['animo', 'mesa'], rival: ['veremos', 'risa'] },
  buena: { kind: 'frase', friend: ['gracias', 'risa'], rival: ['gracias', 'saludo'] },
  suerte: { kind: 'frase', friend: ['risa'], rival: ['hombros', 'risa'] },
  calma: { kind: 'frase', friend: ['hombros'], rival: ['hombros', 'veremos'] },
  veremos: { kind: 'frase', friend: ['animo'], rival: ['risa', 'veremos'] },
  madre: { kind: 'frase', friend: ['madre', 'risa'], rival: ['risa', 'hombros'] },
  // Los dichos de la gira, uno por pueblo: con él te reciben y, al completarlo, lo aprendes.
  'dicho-olivar': { kind: 'frase', friend: ['calma', 'risa'], rival: ['hombros', 'veremos'] },
  'dicho-botica': { kind: 'frase', friend: ['animo', 'risa'], rival: ['veremos', 'risa'] },
  'dicho-fragua': { kind: 'frase', friend: ['mesa', 'animo'], rival: ['risa', 'hombros'] },
  'dicho-camposanto': { kind: 'frase', friend: ['animo', 'mesa'], rival: ['veremos', 'risa'] },
  'dicho-huerta': { kind: 'frase', friend: ['gracias', 'risa'], rival: ['risa', 'hombros'] },
  'dicho-queseria': { kind: 'frase', friend: ['animo', 'aplauso'], rival: ['hombros', 'veremos'] },
  'dicho-corral': { kind: 'frase', friend: ['risa', 'calma'], rival: ['risa', 'veremos'] },
  'dicho-dehesa': { kind: 'frase', friend: ['gracias', 'risa'], rival: ['gracias', 'risa'] },
  'dicho-monte': { kind: 'frase', friend: ['gracias', 'animo'], rival: ['gracias', 'risa'] },
  'dicho-colmenar': { kind: 'frase', friend: ['aplauso', 'risa'], rival: ['veremos', 'risa'] },
  saludo: { kind: 'gesto', friend: ['saludo'], rival: ['saludo'] },
  aplauso: { kind: 'gesto', friend: ['gracias', 'aplauso'], rival: ['gracias', 'saludo'] },
  risa: { kind: 'gesto', friend: ['risa'], rival: ['risa', 'veremos'] },
  hombros: { kind: 'gesto', friend: ['hombros', 'calma'], rival: ['hombros', 'risa'] },
  mesa: { kind: 'gesto', friend: ['mesa', 'animo'], rival: ['calma', 'hombros'] },
  aceitunas: { kind: 'convite', friend: ['gracias'], rival: ['gracias'] },
  pitarra: { kind: 'convite', friend: ['gracias'], rival: ['gracias'] },
  queso: { kind: 'convite', friend: ['gracias'], rival: ['gracias'] },
  castanas: { kind: 'convite', friend: ['gracias'], rival: ['gracias'] },
  perrunillas: { kind: 'convite', friend: ['gracias'], rival: ['gracias'] },
  cafe: { kind: 'convite', friend: ['gracias'], rival: ['gracias'] },
} as const satisfies Record<string, Expression>

export type ExpressionId = keyof typeof TABLE
type OfKind<K extends ExpressionKind> = { [I in ExpressionId]: (typeof TABLE)[I]['kind'] extends K ? I : never }[ExpressionId]
export type TreatId = OfKind<'convite'>
export type GesturedId = OfKind<'gesto'>

export const EXPRESSIONS: Readonly<Record<ExpressionId, { kind: ExpressionKind; friend: readonly ExpressionId[]; rival: readonly ExpressionId[] }>> = TABLE
export const EXPRESSION_IDS = Object.keys(TABLE) as ExpressionId[]
export const expressionsOf = (kind: ExpressionKind): ExpressionId[] => EXPRESSION_IDS.filter((id) => EXPRESSIONS[id].kind === kind)
export const isTreat = (id: ExpressionId): id is TreatId => EXPRESSIONS[id].kind === 'convite'
