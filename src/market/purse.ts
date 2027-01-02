import { FEAT_IDS, featOf, levelOf, type FeatId } from '../achievements/feats'
import { isReached, type MilestoneId } from '../achievements/milestones'
import type { Progress } from '../achievements/progress'
import { isDone, sum } from '../challenge/progress'
import { comesWith, findGood, type Good, type GoodId } from '../content/market'
import { hasReached, TIERS, tierOf, type LeagueId } from '../ranking/leagues'
import type { RankingState } from '../ranking/ranking'

/** Pirritas cobradas y gastadas. El saldo se calcula: así no puede descuadrar. */
export interface Purse {
  /** Cobros que solo se hacen una vez, por su nombre: `liga:plata-3`, `logro:farol`… */
  paid: Readonly<Record<string, number>>
  /** Lo cobrado por los retos diarios y el último día pagado. */
  daily: number
  dailyUntil: string | null
  /** Lo comprado y lo que costó entonces. */
  bought: Readonly<Record<GoodId, number>>
  /** Comprado en modo de prueba: no gasta pirritas de verdad ni vale fuera de él. */
  trial: readonly GoodId[]
}
export const NO_PURSE: Purse = { paid: {}, daily: 0, dailyUntil: null, bought: {}, trial: [] }

/** Lo que paga cada cosa. Una partida suelta no paga: así no compensa perder a propósito para volver a subir. */
export const PAY = {
  /** Una liga nueva y cada división dentro de ella. */
  league: 100, division: 30,
  /** Un logro en su último nivel, y una hazaña, que solo tiene uno. */
  feat: 150, deed: 75,
  /** El reto completo, con al menos una mano conseguida, más una por estrella. */
  daily: 10, star: 1,
} as const
/** Los del anotador y compartir no pagan: dependen de lo que uno escriba. */
const MILESTONE_PAY = { diploma: 50, sobresaliente: 50, sellos: 150, palabras: 150, gira: 150 } as const satisfies Partial<Record<MilestoneId, number>>
export type PaidMilestone = keyof typeof MILESTONE_PAY
export const PAID_MILESTONES = Object.keys(MILESTONE_PAY) as PaidMilestone[]
export const milestonePay = (id: PaidMilestone): number => MILESTONE_PAY[id]
export const featPay = (id: FeatId): number => (featOf(id).levels.length > 1 ? PAY.feat : PAY.deed)
/** Pagan los escalones por encima del primero, que es donde empieza todo el mundo. */
export const tierPay = (i: number): number => (i === 0 ? 0 : TIERS[i].league === TIERS[i - 1].league ? PAY.division : PAY.league)

export type Payment = { amount: number } & ({ kind: 'league'; tier: string } | { kind: 'feat'; id: FeatId } | { kind: 'milestone'; id: PaidMilestone } | { kind: 'daily' })
export interface Facts { progress: Progress; ranking: RankingState }

/** Lo que se ha ganado una sola vez, esté ya cobrado o no. */
function oneOffs({ progress, ranking }: Facts): [key: string, payment: Payment][] {
  const best = TIERS.indexOf(tierOf({ rating: ranking.rating, tier: ranking.best }))
  return [
    ...TIERS.slice(1, best + 1).map(({ id }, i): [string, Payment] => [`liga:${id}`, { kind: 'league', tier: id, amount: tierPay(i + 1) }]),
    ...FEAT_IDS.filter((id) => levelOf(id, progress.feats[id]) >= featOf(id).levels.length).map((id): [string, Payment] => [`logro:${id}`, { kind: 'feat', id, amount: featPay(id) }]),
    ...PAID_MILESTONES.filter((id) => isReached(id, progress)).map((id): [string, Payment] => [`hito:${id}`, { kind: 'milestone', id, amount: milestonePay(id) }]),
  ]
}

/** Cobra lo que falte. Repetirlo no paga dos veces. El progreso tiene que ser el de verdad, no el del modo de prueba. */
export function collect(purse: Purse, facts: Facts): { purse: Purse; payments: Payment[] } {
  const due = oneOffs(facts).filter(([key]) => !Object.hasOwn(purse.paid, key)), payments = due.map(([, p]) => p), { daily } = facts.progress
  let next = due.length ? { ...purse, paid: { ...purse.paid, ...Object.fromEntries(due.map(([key, p]) => [key, p.amount])) } } : purse
  // Solo un día posterior al último pagado: cambiar la fecha del móvil hacia atrás no vuelve a pagar.
  if (daily.day && isDone(daily) && sum(daily.stars) > 0 && (purse.dailyUntil === null || daily.day > purse.dailyUntil)) {
    const amount = PAY.daily + PAY.star * sum(daily.stars)
    payments.push({ kind: 'daily', amount }); next = { ...next, daily: next.daily + amount, dailyUntil: daily.day }
  }
  return { purse: next, payments }
}

const total = (xs: Readonly<Record<string, number>>) => Object.values(xs).reduce((a, b) => a + b, 0)
/** Para probar el mercado entero mientras se desarrolla. */
export const TEST_FUNDS = 5000
export const earnedIn = (p: Purse): number => total(p.paid) + p.daily
export function balance(p: Purse, testing = false): number {
  const real = earnedIn(p) - total(p.bought)
  return testing ? real + TEST_FUNDS - p.trial.reduce((n, id) => n + (findGood(id)?.good.price ?? 0), 0) : real
}
export const owns = (p: Purse, id: string): boolean => comesWith(p.bought, id)
/** Las compras de prueba, como si fueran de verdad. Es lo que ve el modo de prueba; no se guarda. */
export const withTrial = (p: Purse): Purse => ({ ...p, bought: { ...Object.fromEntries(p.trial.map((id) => [id, 0])), ...p.bought } })

export const onSale = (good: Good, best: LeagueId): boolean => !good.league || hasReached(good.league, best)
/** Compra un artículo. Devuelve la misma bolsa si no se puede. */
export function buy(p: Purse, id: GoodId, { best, testing = false }: { best: LeagueId; testing?: boolean }): Purse {
  const good = findGood(id)?.good
  if (!good || owns(testing ? withTrial(p) : p, id) || !onSale(good, best) || balance(p, testing) < good.price) return p
  return testing ? { ...p, trial: [...p.trial, id] } : { ...p, bought: { ...p.bought, [id]: good.price } }
}
