/**
 * Arrayar: cuenta tradicional con cuatro monedas, del 1 al 15.
 * Cada figura es una lista de filas (de atrás hacia delante) y cada número,
 * las monedas apiladas en ese montón.
 */
export type CoinRows = readonly (readonly number[])[]

const FIGURES: readonly CoinRows[] = [
  [],
  [[1]],
  [[1, 1]],
  [[1, 1, 1]],
  [[1, 1, 1, 1]],
  [[2]],
  [[1], [2]],
  [[1, 1], [2]],
  [[3]],
  [[1], [3]],
  [[2, 2]],
  [[1], [1]],
  [[1, 1], [1]],
  [[1, 1, 1], [1]],
  [[4]],
  [],
]

export interface Arrayado { count: number; half: 'malos' | 'buenos'; coins: CoinRows }

/** Los 15 primeros chinos son «malos»; los 15 siguientes, «buenos». */
export function arrayar(points: number): Arrayado {
  const buenos = points > 15
  const count = buenos ? points - 15 : points
  return { count, half: buenos ? 'buenos' : 'malos', coins: FIGURES[count] ?? [] }
}
