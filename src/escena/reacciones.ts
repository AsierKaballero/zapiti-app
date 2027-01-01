import type { FamilyId } from '../content/styles'
import type { ExpressionId } from '../table'
import type { Postura, Trio } from './brazo'

/**
 * Cómo reacciona un personaje con el cuerpo. La mano libre va a una postura y se mueve `va` con ese `ritmo`;
 * el resto acompaña. Son movimientos amplios, con la mano abierta o el puño: nunca se confunden con una seña.
 */
export interface Movimiento extends Postura {
  va: Trio
  ritmo: number
  /** Segundos que dura si se hace aposta; al acabar una mano, los pone la fuerza con que se vive. */
  dura: number
  sonrie?: boolean
  /** Giro de la cabeza (arriba y abajo, a los lados, ladeada) y cuánto se mueve con el mismo ritmo. */
  cabeza?: Trio
  niega?: number
  /** Cuánto se inclina la espalda y cuánto bota al reírse. */
  espalda?: number
  bota?: number
}

const MOVIMIENTOS = {
  puno: { en: [1.10, -1.0, .75], punta: [.05, 1, .1], palma: [-1, 0, -.2], codo: [1, -1, .1], agarre: 'puno', prisa: 14, va: [0, .16, 0], ritmo: 13, dura: 1.6, sonrie: true, cabeza: [-.06, 0, 0] },
  /** Con las cartas en la otra mano, se aplaude contra la muñeca. */
  aplauso: { en: [.16, -2.02, 1.42], punta: [-.35, 1, .15], palma: [-1, -.1, 0], codo: [1, -.7, -.1], agarre: 'plana', prisa: 26, va: [.24, .03, 0], ritmo: 17, dura: 1.9, sonrie: true, cabeza: [.04, 0, 0] },
  /** Se echa atrás con la mano en la barriga. */
  risa: { en: [.40, -2.45, .92], punta: [-1, .1, .2], palma: [0, -.1, -1], codo: [1, -.3, -.2], agarre: 'plana', va: [0, .03, 0], ritmo: 20, dura: 2, sonrie: true, cabeza: [-.20, 0, .08], espalda: -.10, bota: .05 },
  saludo: { en: [1.18, -.95, 1.05], punta: [.05, 1, .15], palma: [-.15, 0, 1], codo: [1, -1, .1], agarre: 'plana', prisa: 11, va: [.03, .02, 0], ritmo: 6, dura: 1.3, sonrie: true, cabeza: [.12, 0, .05] },
  hombros: { en: [1.20, -1.72, 1.0], punta: [.7, .25, .8], palma: [-.1, 1, .1], codo: [1, -.9, -.1], agarre: 'plana', prisa: 12, va: [0, .03, 0], ritmo: 3, dura: 1.7, cabeza: [0, 0, .16], espalda: -.03 },
  /** Un golpe de puño, y otro. */
  mesa: { en: [.80, -1.95, 1.25], punta: [-.35, -.35, 1], palma: [-.2, -1, 0], codo: [1, -.1, -.1], agarre: 'puno', prisa: 24, va: [0, .34, 0], ritmo: 8, dura: 1.1, cabeza: [.05, 0, 0], espalda: .06 },
  /** Alarga la mano para convidar. */
  ofrece: { en: [.62, -1.85, 1.95], punta: [-.1, .15, 1], palma: [-.1, 1, 0], codo: [1, -.5, 0], agarre: 'plana', prisa: 10, va: [0, .03, 0], ritmo: 4, dura: 1.5, sonrie: true, espalda: .12 },
  protesta: { en: [1.12, -1.95, 1.15], punta: [.6, .3, 1], palma: [-.2, 1, .1], codo: [1, -.7, 0], agarre: 'plana', prisa: 12, va: [0, .04, 0], ritmo: 8, dura: 1.5, niega: .16 },
  /** Se lleva la mano a la cabeza. */
  lamento: { en: [.86, -.50, .92], punta: [-1, .6, -.1], palma: [0, .1, -1], codo: [1, -.6, .1], agarre: 'plana', prisa: 10, va: [0, .01, 0], ritmo: 2, dura: 1.8, cabeza: [.20, 0, -.06], espalda: .05, niega: .05 },
} satisfies Record<string, Movimiento>

export type Reaccion = keyof typeof MOVIMIENTOS
export const MOVIMIENTO: Readonly<Record<Reaccion, Movimiento>> = MOVIMIENTOS

/** Lo que hace el cuerpo con cada expresión. Lo que no sale aquí solo se dice, con un gesto de cabeza. */
export const AL_EXPRESAR: Partial<Record<ExpressionId, Reaccion>> = {
  animo: 'puno', buena: 'aplauso', suerte: 'hombros', calma: 'hombros', madre: 'lamento',
  saludo: 'saludo', aplauso: 'aplauso', risa: 'risa', hombros: 'hombros', mesa: 'mesa',
  aceitunas: 'ofrece', pitarra: 'ofrece', queso: 'ofrece', castanas: 'ofrece', perrunillas: 'ofrece', cafe: 'ofrece',
}

/** Cómo vive cada carácter ganar y perder una mano: se turnan, para que no hagan siempre lo mismo. */
export const HUMOR: Readonly<Record<FamilyId, { gana: readonly Reaccion[]; pierde: readonly Reaccion[] }>> = {
  prudente: { gana: ['aplauso', 'puno'], pierde: ['lamento', 'hombros'] },
  equilibrado: { gana: ['puno', 'aplauso'], pierde: ['protesta', 'hombros'] },
  lanzado: { gana: ['mesa', 'puno'], pierde: ['mesa', 'protesta'] },
  farolero: { gana: ['risa', 'aplauso'], pierde: ['risa', 'protesta'] },
  cazador: { gana: ['puno', 'risa'], pierde: ['hombros', 'lamento'] },
}
