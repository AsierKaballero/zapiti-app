import { createRandom } from '../engine'
import type { Drawing } from './tree'

/** Medidas del olivo, en las unidades de su dibujo. Los retratos se colocan con `spotAt`, así que todo encaja a cualquier tamaño. */
export const WIDTH = 390
const ROW = 208, TOP = 46, GROUND = 196, FRAME = 104, MIDDLE = 62
export const LEAVES = ['#7d9468', '#93a87c', '#6b8259', '#a9ba92', '#5d744e']

export interface Olive {
  height: number
  /** Ancho de un retrato con su marco. */
  frame: number
  spotAt: (x: number, row: number) => { x: number; y: number }
  trunk: string
  branches: { d: string; thick: number }[]
  /** Manchas de la copa, sus hojas (un trazo por color) y las aceitunas. */
  crown: { x: number; y: number; rx: number; ry: number }[]
  leaves: string[]
  olives: string
}

const oval = (x: number, y: number, rx: number, ry: number, turn: number) => {
  const dx = rx * Math.cos(turn), dy = rx * Math.sin(turn), p = (n: number) => n.toFixed(1)
  return `M${p(x - dx)} ${p(y - dy)}a${rx} ${ry} ${(turn * 180 / Math.PI).toFixed()} 1 0 ${p(2 * dx)} ${p(2 * dy)}a${rx} ${ry} ${(turn * 180 / Math.PI).toFixed()} 1 0 ${p(-2 * dx)} ${p(-2 * dy)}`
}

/** El olivo de una familia: los mayores en el tronco, los hijos en las ramas y los nietos en la copa. Siempre sale igual. */
export function grow({ spots, links, rows, columns }: Drawing): Olive {
  const column = Math.min(WIDTH / columns, 156), height = TOP + (rows - 1) * ROW + GROUND
  const spotAt = (x: number, row: number) => ({ x: WIDTH / 2 + (x - .5) * columns * column, y: TOP + (rows - 1 - row) * ROW })
  const random = createRandom(7 + spots.length), leaves = LEAVES.map(() => '')
  let olives = ''
  const crown = Array.from({ length: rows - 1 }, (_, i) => spots.filter((s) => s.row === i + 1).map((s) => s.x).sort((a, b) => a - b)).flatMap((xs, i) => {
    const y = spotAt(0, i + 1).y + MIDDLE
    return [
      // Entre dos ramas también hay hojas, para que sea una sola copa.
      ...xs.slice(1).map((x, k) => ({ x: spotAt((x + xs[k]) / 2, 0).x, y: y - 14, rx: column * .6, ry: 70 })),
      ...xs.map((x) => ({ x: spotAt(x, 0).x, y, rx: column * .62, ry: 92 })),
    ]
  })
  for (const { x, y, rx, ry } of crown) {
    for (let i = 0; i < 150; i++) {
      const a = random() * Math.PI * 2, r = Math.sqrt(random()) * 1.04, turn = random() * Math.PI, at = [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)] as const
      if (i % 19) leaves[i % leaves.length] += oval(...at, 12, 4.2, turn); else olives += oval(...at, 6, 4.6, Math.PI / 2)
    }
  }
  const root = spotAt(.5, 0)
  return {
    height, frame: FRAME, spotAt, crown, leaves, olives,
    trunk: `M${root.x - 20} ${root.y - 6}C${root.x - 26} ${root.y + 70} ${root.x - 18} ${root.y + 130} ${root.x - 66} ${height - 16}H${root.x + 66}C${root.x + 18} ${root.y + 130} ${root.x + 26} ${root.y + 70} ${root.x + 20} ${root.y - 6}Z`,
    branches: links.map(({ from, to }) => {
      const a = spotAt(from.x, from.row), b = spotAt(to, from.row + 1), y = a.y + (from.row ? MIDDLE : 24)
      return { d: `M${a.x} ${y}C${a.x} ${a.y - 40} ${b.x} ${a.y} ${b.x} ${b.y + MIDDLE}`, thick: from.row ? 15 : 24 }
    }),
  }
}
