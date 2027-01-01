import { expect, it } from 'vitest'
import { CLANS, membersOf } from './clans'
import { draw } from './tree'

it('dibuja a todos, sin pisarse y con los hijos debajo de los suyos', () => {
  for (const clan of CLANS) {
    const { spots, links, rows, columns } = draw(clan)
    expect(spots.map((s) => s.id).toSorted(), clan.id).toEqual(membersOf(clan).toSorted())
    expect(columns).toBeLessThanOrEqual(3)
    for (let row = 0; row < rows; row++) {
      const xs = spots.filter((s) => s.row === row).map((s) => s.x).toSorted()
      xs.forEach((x, i) => { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(1); if (i) expect(x - xs[i - 1]).toBeGreaterThanOrEqual(1 / columns - 1e-9) })
    }
    expect(links.every((l) => l.from.row < rows - 1)).toBe(true)
  }
})
it('cada rama conserva su color hasta los nietos', () => {
  const at = Object.fromEntries(draw(CLANS[0]).spots.map((s) => [s.id, s]))
  expect(at.ines.line).toBe(at.amparo.line); expect(at.tome.line).toBe(at.julian.line); expect(at.ines.line).not.toBe(at.tome.line); expect(at.vitoria.line).toBeNull()
  expect(at.ines.x).toBe(at.amparo.x)
})
