import { BETS } from '../engine'
import type { Messages } from '../i18n'

/**
 * Cómo se grita cada apuesta. Solo cambia el texto: las reglas son las mismas.
 * Los gritos no se traducen: son parte del juego y se dicen igual en cualquier idioma.
 */
interface Cantos {
  /** Nombre propio de cada nivel; si falta, vale el del idioma elegido. */
  names?: readonly string[]
  calls: readonly string[]
}

export const CANTOS = {
  comun: { calls: ['', '¡Truco!', '¡Valen seis!', '¡Valen nueve!', '¡Valen doce!', '¡Valen quince!', '¡Ahorrisi!'] },
  acebo: { names: ['Mano', 'Trucu', 'Seis', 'Nuevi', 'Doci', 'Quinci', 'Ajorrisi'], calls: ['', '¡Trucu!', '¡Valin seis!', '¡Valin nuevi!', '¡Valin doci!', '¡Valin quinci!', '¡Ajorrisi!'] },
} as const satisfies Record<string, Cantos>
export type CantosId = keyof typeof CANTOS

export interface BetText { name: string; call: string }

/** Nombre y grito por nivel, en el orden de `BETS`. */
export function betTexts(id: CantosId, t: Messages): readonly BetText[] {
  const { names = t.bets, calls }: Cantos = CANTOS[id]
  return BETS.map((_, level) => ({ name: names[level], call: calls[level] }))
}
