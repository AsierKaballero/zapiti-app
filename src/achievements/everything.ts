import { CHARACTERS } from '../content/characters'
import { LESSONS } from '../content/lessons'
import { WORD_IDS } from '../content/words'
import { NO_DAILY } from '../challenge/progress'
import { ROUTE, TABLES } from '../tour/tour'
import { TELLS_TO_READ, type Dossier, type DossierState } from './dossier'
import { FEAT_IDS, featOf } from './feats'
import { withTrial } from '../market/purse'
import type { Progress } from './progress'

const A_LOT = 999
const FULL: Dossier = { games: 1, won: 1, tells: TELLS_TO_READ, said: 1, solo: 1 }
const atLeast = (d: Dossier | undefined): Dossier => (d ? { games: Math.max(d.games, 1), won: Math.max(d.won, 1), tells: Math.max(d.tells, TELLS_TO_READ), said: Math.max(d.said, 1), solo: Math.max(d.solo, 1) } : FULL)

/** Como si ya se hubiera conseguido todo, con las cuentas de verdad donde las hay. Es lo que enseña el modo de prueba; no se guarda nunca. Lo del mercado hay que comprarlo también aquí, con pirritas de prueba. */
export const withEverything = (p: Progress): Progress => ({
  feats: Object.fromEntries(FEAT_IDS.map((id) => [id, featOf(id).levels.at(-1)])) as Progress['feats'],
  lessons: LESSONS.map((l) => l.id), quiz: LESSONS.map((l) => l.id), words: [...WORD_IDS], tour: Object.fromEntries(ROUTE.map((id) => [id, TABLES.length])),
  deeds: { scored: A_LOT, tournament: A_LOT, shared: A_LOT, taught: A_LOT },
  daily: { ...NO_DAILY, best: A_LOT, perfect: A_LOT, total: A_LOT },
  purse: withTrial(p.purse),
  dossier: Object.fromEntries(CHARACTERS.map(({ id }) => [id, atLeast(p.dossier[id])])) as DossierState,
})
