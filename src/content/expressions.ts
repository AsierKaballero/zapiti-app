import type { Progress } from '../achievements/progress'
import type { ClanId } from '../clans/clans'
import { EXPRESSION_IDS, expressionsOf, type ExpressionId, type ExpressionKind } from '../table/expressions'
import { isMet, type Goal } from './prizes'

/** Lo que hay que hacer para ganar cada expresión. Las que no están aquí vienen de serie. */
export const EXPRESSION_GOALS: Partial<Record<ExpressionId, Goal>> = {
  calma: { kind: 'feat', feat: 'buena-retirada', level: 1 },
  veremos: { kind: 'feat', feat: 'farol', level: 1 },
  madre: { kind: 'feat', feat: 'remontada', level: 1 },
  hombros: { kind: 'feat', feat: 'con-lo-puesto', level: 1 },
  mesa: { kind: 'feat', feat: 'mano-cara', level: 1 },
  queso: { kind: 'stamps', need: 2 },
  castanas: { kind: 'stamps', need: 5 },
  perrunillas: { kind: 'streak', need: 2 },
  cafe: { kind: 'total', need: 20 },
  'dicho-olivar': { kind: 'village', id: 'olivar' },
  'dicho-botica': { kind: 'village', id: 'botica' },
  'dicho-fragua': { kind: 'village', id: 'fragua' },
  'dicho-camposanto': { kind: 'village', id: 'camposanto' },
  'dicho-huerta': { kind: 'village', id: 'huerta' },
  'dicho-queseria': { kind: 'village', id: 'queseria' },
  'dicho-corral': { kind: 'village', id: 'corral' },
  'dicho-dehesa': { kind: 'village', id: 'dehesa' },
  'dicho-monte': { kind: 'village', id: 'monte' },
  'dicho-colmenar': { kind: 'village', id: 'colmenar' },
}

/** El dicho de un pueblo. */
export const sayingFrom = (village: ClanId): ExpressionId => `dicho-${village}`

export const canUse = (id: ExpressionId, p: Progress): boolean => isMet(EXPRESSION_GOALS[id], p)
export const usable = (kind: ExpressionKind, p: Progress): ExpressionId[] => expressionsOf(kind).filter((id) => canUse(id, p))
/** Las ganadas entre dos momentos. */
export const newExpressions = (before: Progress, after: Progress): ExpressionId[] => EXPRESSION_IDS.filter((id) => !canUse(id, before) && canUse(id, after))
