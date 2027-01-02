import { expect, it } from 'vitest'
import { NO_DAILY } from '../challenge/progress'
import { CHARACTERS } from '../content/characters'
import { earned, idsOf, prizeOf, SLOTS } from '../content/prizes'
import { isComplete } from './dossier'
import { withEverything } from './everything'
import { MILESTONE_IDS, isReached, NO_DEEDS } from './milestones'
import { NO_PURSE } from '../market/purse'

const played = { games: 7, won: 0, tells: 1, said: 0, solo: 0 }
const all = withEverything({ feats: {}, lessons: [], quiz: [], deeds: NO_DEEDS, daily: NO_DAILY, dossier: { ovidio: played }, words: [], tour: {}, purse: NO_PURSE })

it('el modo de prueba abre todos los premios que no se venden, fichas y logros', () => {
  for (const slot of SLOTS) expect(earned(slot, all)).toEqual(idsOf(slot).filter((id) => prizeOf(slot, id).goal?.kind !== 'sale'))
  expect(CHARACTERS.filter((c) => !isComplete(all.dossier, c.id))).toEqual([])
  expect(MILESTONE_IDS.filter((id) => !isReached(id, all))).toEqual([])
})
it('y respeta las cuentas de verdad', () => expect(all.dossier.ovidio).toMatchObject({ games: 7, won: 1 }))
