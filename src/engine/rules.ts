/**
 * Reglas configurables. Todo aquello en lo que las fuentes o los pueblos
 * difieren vive aquí, no repartido por el motor. Ver docs/REGLAS.md.
 */
export interface RuleSet {
  /** Asientos en la mesa; las parejas se alternan. */
  players: 2 | 4 | 6
  /** Chinos para ganar una chica. */
  chicaTarget: number
  /** Chicas necesarias para ganar la partida. */
  chicasToWin: 1 | 2
  /** Chinos que vale la mano cuando una pareja juega «al ver». */
  alVerStake: 1 | 2
  /** Chinos que se ceden al irse a casa estando «al ver». */
  alVerFold: number
  /** A 29–28 o 29–29 nadie se va a casa ni apuesta. */
  lockTightFinish: boolean
  /** Quién gana si las tres rondas empatan. */
  allTied: 'mano' | 'nadie'
}

export const DEFAULT_RULES: RuleSet = {
  players: 4,
  chicaTarget: 30,
  chicasToWin: 2,
  alVerStake: 2,
  alVerFold: 2,
  lockTightFinish: true,
  allTied: 'mano',
}

/** Escalera de apuestas. El nivel 0 es la mano sin cantar. */
export const BETS = [
  { value: 1, name: 'Mano', call: '' },
  { value: 3, name: 'Truco', call: '¡Truco!' },
  { value: 6, name: 'Seis', call: '¡Valen seis!' },
  { value: 9, name: 'Nueve', call: '¡Valen nueve!' },
  { value: 12, name: 'Doce', call: '¡Valen doce!' },
  { value: 15, name: 'Quince', call: '¡Valen quince!' },
  { value: 30, name: 'Ajorrise', call: '¡Ajorrise!' },
] as const

export const MAX_BET = BETS.length - 1
