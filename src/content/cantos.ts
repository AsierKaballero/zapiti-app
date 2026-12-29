import { BETS } from '../engine'

/** Cómo se canta cada apuesta. Solo cambia el texto: las reglas son las mismas. */
export interface Cantos {
  label: string
  /** Nombre y grito por nivel, en el orden de `BETS`. */
  bets: readonly { name: string; call: string }[]
}

const cantos = (label: string, ...pairs: [name: string, call: string][]): Cantos => ({ label, bets: [{ name: 'Mano', call: '' }, ...pairs.map(([name, call]) => ({ name, call }))] })

export const CANTOS = {
  comun: cantos('Comunes', ['Truco', '¡Truco!'], ['Seis', '¡Valen seis!'], ['Nueve', '¡Valen nueve!'], ['Doce', '¡Valen doce!'], ['Quince', '¡Valen quince!'], ['Ahorrisi', '¡Ahorrisi!']),
  acebo: cantos('De Acebo', ['Trucu', '¡Trucu!'], ['Seis', '¡Valin seis!'], ['Nuevi', '¡Valin nuevi!'], ['Doci', '¡Valin doci!'], ['Quinci', '¡Valin quinci!'], ['Ajorrisi', '¡Ajorrisi!']),
} as const satisfies Record<string, Cantos>
export type CantosId = keyof typeof CANTOS

export const LADDER = BETS.map((value, level) => ({ value, name: CANTOS.comun.bets[level].name }))
