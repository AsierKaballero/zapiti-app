import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { LEAGUES } from '../ranking/leagues'
import { LEGEND_IDS, LEGENDS, NOTEBOOK } from './notebook'

it('cada liga tiene su página, con fuente y foto', () => {
  for (const { id } of LEAGUES) {
    expect(NOTEBOOK[id].source.url, id).toMatch(/^https:\/\//)
    expect(existsSync(`src/ui/cuaderno/${id}.webp`), id).toBe(true)
  }
})

it('cada leyenda dice de dónde sale', () => {
  for (const id of LEGEND_IDS) expect(LEGENDS[id].source.url, id).toMatch(/^https:\/\//)
})
