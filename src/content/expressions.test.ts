import { expect, it } from 'vitest'
import { withEverything } from '../achievements/everything'
import { NO_DAILY } from '../challenge/progress'
import type { Progress } from '../achievements/progress'
import { EXPRESSION_IDS, EXPRESSIONS, type ExpressionKind } from '../table'
import { newExpressions, usable } from './expressions'
import { NO_PURSE } from '../market/purse'

const none: Progress = { feats: {}, lessons: [], quiz: [], words: [], deeds: { scored: 0, tournament: 0, shared: 0, taught: 0 }, daily: NO_DAILY, dossier: {}, tour: {}, purse: NO_PURSE }
const KINDS: readonly ExpressionKind[] = ['frase', 'gesto', 'convite']

it('de cada tipo hay alguna para empezar, y con todo ganado están todas', () => {
  for (const kind of KINDS) expect(usable(kind, none).length).toBeGreaterThan(1)
  expect(KINDS.flatMap((k) => usable(k, withEverything(none)))).toHaveLength(EXPRESSION_IDS.length)
})

it('avisa de las recién ganadas una sola vez', () => {
  const now = { ...none, daily: { ...NO_DAILY, best: 2 } }
  expect(newExpressions(none, now)).toEqual(['perrunillas'])
  expect(newExpressions(now, now)).toEqual([])
})

it('se contesta con frases y gestos, no con convites', () => {
  for (const { friend, rival } of Object.values(EXPRESSIONS)) for (const id of [...friend, ...rival]) expect(EXPRESSIONS[id].kind).not.toBe('convite')
})
