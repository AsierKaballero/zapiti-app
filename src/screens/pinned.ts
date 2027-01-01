import { featOf, levelOf, type FeatId, type FeatState } from '../achievements/feats'
import type { Messages } from '../i18n'

/** Si el logro fijado existe y aún le queda algún nivel. */
export const isPursued = (id: FeatId | null, feats: FeatState): id is FeatId => id !== null && !!featOf(id) && levelOf(id, feats[id]) < featOf(id).levels.length

/** Avance del logro que se persigue, en una línea. */
export function pinnedLine(t: Messages, id: FeatId, times = 0): string {
  const level = levelOf(id, times)
  return `${t.logros.feats[id].name}: ${featOf(id).levels.length > 1 ? t.logros.toNext(times, featOf(id).levels[level], level + 1) : t.logros.feats[id].how}`
}
