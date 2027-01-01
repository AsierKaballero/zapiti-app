import { expect, it } from 'vitest'
import { CLANS } from './clans'
import { grow, WIDTH } from './olive'
import { draw } from './tree'

it.each(CLANS)('el olivo de $id cabe a lo ancho, con los mayores abajo y sin marcos encima de otros', (clan) => {
  const drawing = draw(clan), olive = grow(drawing), at = drawing.spots.map((s) => ({ ...s, ...olive.spotAt(s.x, s.row) }))
  expect(olive.branches).toHaveLength(drawing.links.length)
  for (const a of at) {
    expect(a.x - olive.frame / 2).toBeGreaterThanOrEqual(0)
    expect(a.x + olive.frame / 2).toBeLessThanOrEqual(WIDTH)
    for (const b of at) {
      if (a.row < b.row) expect(a.y).toBeGreaterThan(b.y)
      if (a !== b && a.row === b.row) expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(olive.frame)
    }
  }
})
