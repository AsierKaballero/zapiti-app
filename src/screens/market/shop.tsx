import { useState } from 'react'
import { FEAT_IDS } from '../../achievements/feats'
import { href } from '../../app/router'
import { isTesting } from '../../app/testing'
import { findGood, goodIdOf, type Good, type GoodId } from '../../content/market'
import { canTakeOff, worn, type Slot } from '../../content/prizes'
import { putOn } from '../../content/wardrobe'
import { tierName } from '../../i18n'
import { useI18n } from '../../i18n/useI18n'
import { balance, buy, earnedIn, featPay, milestonePay, onSale, owns, PAID_MILESTONES, PAY, TEST_FUNDS, tierPay, withTrial } from '../../market/purse'
import { TIERS, tierOf } from '../../ranking/leagues'
import { useStored } from '../../storage/useStored'
import { useOpenLeague, useUnlocked } from '../../storage/useUnlocked'
import { Icon, Sheet } from '../../ui/bits'
import { Pirritas } from '../../ui/Pirritas'

const motifOf = (motifs: object, { slot, id }: Good): string | undefined => (motifs as Partial<Record<Slot, Record<string, string>>>)[slot]?.[id]

/** Saldo, liga y compras, contando con el modo de prueba. */
export function useShop() {
  const [purse, set] = useStored('purse'), [settings, setSettings] = useStored('settings'), testing = isTesting(settings), best = useOpenLeague()
  const mine = testing ? withTrial(purse) : purse
  return { purse, settings, setSettings, testing, best, mine, funds: balance(purse, testing), buy: (id: GoodId) => set(buy(purse, id, { best, testing })), emptyTrial: () => set({ ...purse, trial: [] }) }
}

/** Dirección de un artículo dentro de su puesto. */
export const wishHref = (id: string) => href('mercado', findGood(id)?.stall ?? '', id.replace('/', '-'))

/** El trato: comprarlo, ponérselo o ahorrar para él. */
export function Deal({ good, onBuy }: { good: Good; onBuy?: () => void }) {
  const { t } = useI18n(), { mine, settings, setSettings, best, funds, buy: purchase } = useShop(), unlocked = useUnlocked()
  const id = goodIdOf(good), { slot, price } = good, have = owns(mine, id), on = have && worn(slot, settings[slot], unlocked) === good.id, sale = onSale(good, best), short = price - funds
  const [fresh, setFresh] = useState(false)
  const motif = motifOf(t.prizes.motifs, good), wished = settings.wish === id
  return (
    <>
      {motif && <p className="lead">{motif}</p>}
      {have ? <>
        {fresh && <p className="bought" role="status">{t.market.bought}</p>}
        {on ? <p className="wearing-it"><Icon name="hecho" />{t.prizes.wearing}{canTakeOff(slot) && <button className="btn small" onClick={() => setSettings(putOn(settings, slot, null))}>{t.market.takeOff}</button>}</p>
          : <button className="btn primary" onClick={() => setSettings(putOn(settings, slot, good.id))}>{t.market.wear}</button>}
        <small>{t.market.seen[slot as keyof typeof t.market.seen]}</small>
      </> : <>
        <p className="price"><Pirritas n={price} /><small>{!sale ? t.market.opensAt(t.leagues[good.league!].name) : short > 0 ? t.market.missing(short) : t.market.left(funds - price)}</small></p>
        {sale && short <= 0 && <button className="btn primary" onClick={() => { purchase(id); setFresh(true); onBuy?.() }}>{t.market.buy}</button>}
        <button className="btn" aria-pressed={wished} onClick={() => setSettings({ ...settings, wish: wished ? null : id })}><Icon name="chincheta" />{wished ? t.market.unwish : t.market.wish}</button>
        <small>{t.market.seen[slot as keyof typeof t.market.seen]}</small>
      </>}
    </>
  )
}

/** El saldo, que abre la bolsa. */
export function PurseButton() {
  const { t } = useI18n(), { funds } = useShop(), [open, setOpen] = useState(false)
  return <><button className="purse" onClick={() => setOpen(true)} aria-label={`${t.market.purse}: ${t.market.coins(funds)}`}><Pirritas n={funds} /></button>{open && <PurseSheet onClose={() => setOpen(false)} />}</>
}

/** De dónde salen las pirritas y qué queda por cobrar. */
function PurseSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n(), { purse, funds, testing } = useShop(), [ranking] = useStored('ranking')
  const best = TIERS.indexOf(tierOf({ rating: ranking.rating, tier: ranking.best })), next = TIERS[best + 1], paid = (key: string) => Object.hasOwn(purse.paid, key)
  const ways = t.market.ways, feats = FEAT_IDS.filter((id) => paid(`logro:${id}`)).length, extras = PAID_MILESTONES.filter((id) => id !== 'diploma'), got = extras.filter((id) => paid(`hito:${id}`)).length
  const rows = [
    ['reto', 'racha', ways.daily, ways.dailyHint, t.market.upTo(PAY.daily + PAY.star, PAY.daily + PAY.star * 9)],
    ...(next ? [['ranking', 'ranking', ways.league, ways.leagueHint(tierName(t, next)), `+${tierPay(best + 1)}`] as const] : []),
    ['logros', 'estrella', ways.feats, t.market.have(feats, FEAT_IDS.length), t.market.upTo(...span(FEAT_IDS.map(featPay)))],
    ['logros', 'libro', ways.milestones, t.market.have(got, extras.length), t.market.upTo(...span(extras.map(milestonePay)))],
    ...(paid('hito:diploma') ? [] : [['aprender', 'libro', ways.lessons, ways.lessonsHint, `+${milestonePay('diploma')}`] as const]),
  ] as const
  return (
    <Sheet title={t.market.purse} onClose={onClose}>
      <p className="funds"><Pirritas n={funds} /><small>{testing ? t.market.testing(TEST_FUNDS) : t.market.earnedSoFar(earnedIn(purse))}</small></p>
      <h3 className="tight">{ways.title}</h3>
      <ul className="ways">{rows.map(([path, icon, name, hint, pay]) => <li key={name}><a href={href(path)}><Icon name={icon} /><span><strong>{name}</strong><small>{hint}</small></span><b>{pay}</b></a></li>)}</ul>
      <p className="note">{t.market.once}</p>
    </Sheet>
  )
}
const span = (xs: readonly number[]): [number, number] => [Math.min(...xs), Math.max(...xs)]
