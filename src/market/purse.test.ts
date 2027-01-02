import { describe, expect, it } from 'vitest'
import { FEAT_IDS, featOf } from '../achievements/feats'
import { NO_DEEDS } from '../achievements/milestones'
import type { Progress } from '../achievements/progress'
import { withEverything } from '../achievements/everything'
import { NO_DAILY, type DailyState } from '../challenge/progress'
import { LESSONS } from '../content/lessons'
import { findGood, GOOD_IDS, STALL_IDS, STALLS, goodIdOf } from '../content/market'
import { type Goal, idsOf, isMet, prizeOf, SLOTS, worn } from '../content/prizes'
import { LOCALES } from '../i18n'
import { TIERS } from '../ranking/leagues'
import { awardPoints, INITIAL_RANKING, recordMatch, type RankingState } from '../ranking/ranking'
import { Storage } from '../storage/storage'
import { openCashier, payNews } from './cashier'
import { balance, buy, collect, NO_PURSE, TEST_FUNDS, type Purse } from './purse'

const none: Progress = { feats: {}, lessons: [], quiz: [], deeds: NO_DEEDS, daily: NO_DAILY, dossier: {}, tour: {}, words: [], purse: NO_PURSE }
const run = (purse: Purse, progress: Partial<Progress> = {}, ranking: RankingState = INITIAL_RANKING) => collect(purse, { progress: { ...none, ...progress }, ranking })
const day = (d: string, stars: number[]): DailyState => ({ ...NO_DAILY, day: d, stars })
const rich: Purse = { ...NO_PURSE, daily: 1000 }

describe('cobrar', () => {
  it('quien empieza no cobra nada, y cobrar dos veces no paga dos veces', () => {
    expect(run(NO_PURSE)).toEqual({ purse: NO_PURSE, payments: [] })
    const once = run(NO_PURSE, { lessons: LESSONS.map((l) => l.id) })
    expect(once.payments).toEqual([{ kind: 'milestone', id: 'diploma', amount: 50 }])
    expect(run(once.purse, { lessons: LESSONS.map((l) => l.id) })).toEqual({ purse: once.purse, payments: [] })
  })
  it('bajar de liga a propósito y volver a subir no da nada', () => {
    const up = awardPoints(INITIAL_RANKING, 160), first = run(NO_PURSE, {}, up)
    expect(first.payments.map((p) => p.amount)).toEqual([30, 30, 100])
    let r = up
    for (let i = 0; i < 20; i++) r = recordMatch(r, { at: '', skills: ['aprendiz', 'aprendiz', 'aprendiz'], won: false, chicas: [0, 1] })
    expect(r.rating).toBeLessThan(up.rating)
    expect(run(first.purse, {}, r).payments).toEqual([])
    expect(run(first.purse, {}, awardPoints(r, up.rating - r.rating)).payments).toEqual([])
  })
  it('ganar o perder una partida suelta no paga', () => {
    for (const won of [true, false]) expect(run(NO_PURSE, {}, recordMatch(INITIAL_RANKING, { at: '', skills: ['aprendiz', 'aprendiz', 'aprendiz'], won, chicas: [0, 0] })).payments).toEqual([])
  })
  it('el reto paga entero, una vez al día y nunca por un día pasado', () => {
    expect(run(NO_PURSE, { daily: day('2027-01-03', [3, 2]) }).payments).toEqual([])
    expect(run(NO_PURSE, { daily: day('2027-01-03', [0, 0, 0]) }).payments).toEqual([])
    const { purse, payments } = run(NO_PURSE, { daily: day('2027-01-03', [3, 2, 0]) })
    expect(payments).toEqual([{ kind: 'daily', amount: 15 }])
    for (const d of ['2027-01-03', '2027-01-02']) expect(run(purse, { daily: day(d, [3, 3, 3]) }).payments).toEqual([])
    expect(run(purse, { daily: day('2027-01-04', [3, 3, 3]) }).purse.daily).toBe(15 + 19)
  })
  it('un logro paga en su último nivel y lo que se apunta a mano no paga', () => {
    expect(run(NO_PURSE, { feats: { farol: featOf('farol').levels.at(-1)! - 1 } }).payments).toEqual([])
    expect(run(NO_PURSE, { feats: { farol: featOf('farol').levels.at(-1)!, 'a-cero': 1 } }).payments.map((p) => p.amount)).toEqual([150, 75])
    expect(run(NO_PURSE, { deeds: { scored: 9, tournament: 9, shared: 9, taught: 9 } }).payments).toEqual([])
  })
  it('con todo conseguido da para comprarlo todo, y con lo primero, un emblema', () => {
    const all = run(NO_PURSE, withEverything(none), { ...INITIAL_RANKING, best: TIERS.at(-1)!.id })
    expect(balance(all.purse)).toBeGreaterThanOrEqual(GOOD_IDS.reduce((n, id) => n + findGood(id)!.good.price, 0))
    expect(Object.keys(all.purse.paid)).toHaveLength(TIERS.length - 1 + FEAT_IDS.length + 5)
  })
  it('la caja cobra sola al guardar, venga de donde venga, y lo cuenta', () => {
    const storage = new Storage({ read: () => null, write: () => true }), close = openCashier(storage)
    storage.set('ranking', awardPoints(storage.get('ranking'), 60))
    expect(storage.get('purse').paid).toEqual({ 'liga:bronce-2': 30 })
    expect(payNews.get()).toEqual([{ kind: 'league', tier: 'bronce-2', amount: 30 }])
    close(); payNews.clear()
  })
})

describe('comprar', () => {
  it('descuenta el precio y deja ponérselo', () => {
    const p = buy(rich, 'emblem/olivo', { best: 'bronce' })
    expect(balance(p)).toBe(940)
    expect(worn('emblem', 'olivo', { ...none, purse: p })).toBe('olivo')
    expect(worn('emblem', 'olivo', none)).toBeNull()
    expect(buy(p, 'emblem/olivo', { best: 'bronce' })).toBe(p)
  })
  it('no fía ni adelanta lo de otra liga', () => {
    expect(buy(NO_PURSE, 'emblem/olivo', { best: 'bronce' })).toBe(NO_PURSE)
    expect(buy(rich, 'hat/fragua', { best: 'plata' })).toBe(rich)
    expect(balance(buy(rich, 'hat/fragua', { best: 'oro' }))).toBe(940)
    expect(buy(rich, 'felt/granate', { best: 'jalama' })).toBe(rich)
  })
  it('quien compró un atuendo entero tiene sus prendas, no las paga otra vez ni pierde lo que gastó', () => {
    const p: Purse = { ...rich, bought: { 'outfit/herrero': 450 } }
    expect(buy(p, 'hat/fragua', { best: 'jalama' })).toBe(p)
    expect(balance(p)).toBe(550)
    expect(Object.keys(buy(p, 'hat/boina', { best: 'bronce' }).bought)).toEqual(['outfit/herrero', 'hat/boina'])
  })
  it('subir un precio después no cambia el saldo de quien ya compró', () => expect(balance({ ...rich, bought: { 'emblem/olivo': 10 } })).toBe(990))
  it('las compras de prueba no gastan las de verdad ni valen fuera de la prueba', () => {
    const p = buy(rich, 'hat/velo', { best: 'jalama', testing: true })
    expect([balance(p), balance(p, true)]).toEqual([1000, 1000 + TEST_FUNDS - 90])
    const goal = prizeOf('hat', 'velo').goal
    expect([isMet(goal, { ...none, purse: p }), isMet(goal, withEverything({ ...none, purse: p }))]).toEqual([false, true])
  })
})

describe('el género', () => {
  it('cada artículo es un premio que solo se consigue comprándolo, y al revés', () => {
    const sold = SLOTS.flatMap((slot) => idsOf(slot).flatMap((id) => { const { goal, retired } = prizeOf(slot, id) as { goal?: Goal; retired?: true }; return goal?.kind === 'sale' && !retired ? [[`${slot}/${id}`, goal.id]] : [] }))
    for (const [id, goal] of sold) expect(goal).toBe(id)
    expect(sold.map(([id]) => id).sort()).toEqual([...GOOD_IDS].sort())
    expect(STALL_IDS.flatMap((s) => STALLS[s].goods.map(goodIdOf))).toHaveLength(GOOD_IDS.length)
  })
  it('en todos los idiomas las pirritas se llaman pirritas', () => { for (const { t } of Object.values(LOCALES)) expect(t.market.coins(3)).toBe('3 pirritas') })
})
