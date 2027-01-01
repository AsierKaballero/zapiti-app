import { CHARACTERS } from '../content/characters'
import { FACTS, factsOf } from './dossier'
import { FEAT_IDS, featOf, levelOf } from './feats'
import { isReached, MILESTONE_IDS } from './milestones'
import type { Progress } from './progress'

const sum = <T,>(all: readonly T[], of: (x: T) => number) => all.reduce((n, x) => n + of(x), 0)
const TOTAL = sum(FEAT_IDS, (id) => featOf(id).levels.length) + MILESTONE_IDS.length + CHARACTERS.length * FACTS.length

/** Cuántos logros se llevan: niveles de las jugadas, lo de fuera de la mesa y datos de las fichas. */
export const achieved = (p: Progress): { won: number; total: number } => ({
  won: sum(FEAT_IDS, (id) => levelOf(id, p.feats[id])) + sum(MILESTONE_IDS, (id) => Number(isReached(id, p))) + sum(CHARACTERS, (c) => factsOf(p.dossier, c.id).length),
  total: TOTAL,
})
