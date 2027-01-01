import { expect, it } from 'vitest'
import { recordGame } from '../achievements/dossier'
import { CLANS } from '../clans/clans'
import { LOCALES } from '../i18n'
import { stampsOf, VILLAGES } from './villages'

it('cada familia tiene su pueblo en el mapa, con fuente y en un sitio distinto', () => {
  for (const { id } of CLANS) expect(VILLAGES[id].source.url, id).toMatch(/^https:\/\//)
  expect(new Set(CLANS.map(({ id }) => VILLAGES[id].at.join())).size).toBe(CLANS.length)
  for (const { t } of Object.values(LOCALES)) expect(new Set(CLANS.map(({ id }) => t.clans.names[id].place)).size).toBe(CLANS.length)
})

it('el sello lo pone la primera victoria contra alguien de la familia, no la derrota', () => {
  const lost = recordGame({}, ['vitoria'], false, false)
  expect(stampsOf(lost)).toEqual([])
  expect(stampsOf(recordGame(lost, ['bernabe', 'hipolito'], true, false))).toEqual(['olivar', 'botica'])
})
