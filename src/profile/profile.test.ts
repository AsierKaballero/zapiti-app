import { expect, it } from 'vitest'
import { FEAT_IDS } from '../achievements/feats'
import { MILESTONE_IDS } from '../achievements/milestones'
import { progressFrom } from '../achievements/progress'
import { DEFAULTS } from '../storage/storage'
import { frameable, framedIn, NO_PROFILE, putInFrame } from './profile'

const nothing = progressFrom((key) => DEFAULTS[key])

it('solo se enmarca lo conseguido', () => {
  expect(frameable(nothing)).toEqual([])
  const p = { ...nothing, feats: { farol: 1, ahorrisi: 0 }, deeds: { ...nothing.deeds, shared: 1 } }
  expect(frameable(p)).toEqual(['farol', 'compartir'])
  expect(framedIn({ ...NO_PROFILE, framed: ['ahorrisi', 'farol'] }, p)).toEqual(['farol'])
})

it('un logro nunca sale en dos marcos ni deja huecos', () => {
  expect(putInFrame([], 2, 'farol')).toEqual(['farol'])
  expect(putInFrame(['farol', 'remontada'], 1, 'farol')).toEqual(['farol'])
  expect(putInFrame(['farol', 'remontada'], 0, 'ahorrisi')).toEqual(['ahorrisi', 'remontada'])
  expect(putInFrame(['farol', 'remontada'], 0, null)).toEqual(['remontada'])
})

it('las jugadas y los demás logros no comparten nombre: se guardan juntos', () => {
  expect(FEAT_IDS.filter((id) => (MILESTONE_IDS as string[]).includes(id))).toEqual([])
})
