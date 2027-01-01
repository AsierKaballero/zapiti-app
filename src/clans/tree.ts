import type { Branch, Clan, Kin } from './clans'
import type { CharacterId } from '../content/characters'

/** Un pariente en su sitio del dibujo. `x`, de 0 a 1; `row`, su generación; `line`, la rama de la que sale (`null`, los mayores). */
export interface Spot { id: CharacterId; kin: Kin; x: number; row: number; line: number | null }
/** De una pareja, o de quien esté solo, a cada hijo suyo. */
export interface Link { from: { x: number; row: number; couple: boolean }; to: number; line: number }
export interface Drawing { spots: Spot[]; couples: { from: number; to: number; row: number; line: number | null }[]; links: Link[]; rows: number; columns: number }

const people = (b: Branch) => (b.with ? [b, b.with] : [b])
const width = (b: Branch): number => Math.max(people(b).length, (b.children ?? []).reduce((n, c) => n + width(c), 0))

/** Reparte el árbol en columnas: cada pareja queda centrada sobre sus hijos. Vale para cualquier familia. */
export function draw({ tree }: Pick<Clan, 'tree'>): Drawing {
  const columns = width(tree), out: Drawing = { spots: [], couples: [], links: [], rows: 0, columns }
  const place = (b: Branch, left: number, row: number, line: number | null): number => {
    const all = people(b), wide = width(b), start = left + (wide - all.length) / 2, xs = all.map((_, i) => (start + i + .5) / columns), mid = (xs[0] + xs[xs.length - 1]) / 2
    out.rows = Math.max(out.rows, row + 1)
    all.forEach(({ id, kin }, i) => out.spots.push({ id, kin, x: xs[i], row, line }))
    if (all.length > 1) out.couples.push({ from: xs[0], to: xs[1], row, line })
    const kids = b.children ?? []
    let at = left + (wide - kids.reduce((n, c) => n + width(c), 0)) / 2
    kids.forEach((kid, i) => {
      const own = line ?? i, x = place(kid, at, row + 1, own)
      out.links.push({ from: { x: mid, row, couple: all.length > 1 }, to: x, line: own }); at += width(kid)
    })
    return mid
  }
  place(tree, 0, 0, null)
  return out
}
