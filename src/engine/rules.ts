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

/** Escalera de apuestas, en chinos. El nivel 0 es la mano sin cantar. Los nombres están en `content/cantos.ts`. */
export const BETS = [1, 3, 6, 9, 12, 15, 30] as const

export const MAX_BET = BETS.length - 1
