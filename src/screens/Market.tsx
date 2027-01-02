import { lazy, Suspense, useState } from 'react'
import { FEAT_IDS } from '../achievements/feats'
import { href } from '../app/router'
import { isTesting } from '../app/testing'
import { characterOf } from '../content/characters'
import { findGood, goodIdOf, STALL_IDS, STALLS, type Good, type GoodId, type StallId } from '../content/market'
import { canTakeOff, worn, type PrizeIds, type Slot } from '../content/prizes'
import { tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { balance, buy, earnedIn, featPay, milestonePay, onSale, owns, PAID_MILESTONES, PAY, TEST_FUNDS, tierPay, withTrial } from '../market/purse'
import { TIERS, tierOf } from '../ranking/leagues'
import { useAvatar, useOwn, useTraits } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { useOpenLeague, useUnlocked } from '../storage/useUnlocked'
import { Icon, Page, Sheet } from '../ui/bits'
import { EmblemArt } from '../ui/Emblem'
import { FramedMe } from '../ui/Framed'
import { MyPortrait } from '../ui/MyPortrait'
import { Pirritas } from '../ui/Pirritas'
import { nameOf, SAMPLE } from './Prizes'

const Figura = lazy(() => import('../escena/Figura'))
/** Fotos de la plaza y de cada puesto, hechas con la escena en 3D: `npm run mercado`. */
const PHOTOS = import.meta.glob<string>('../ui/mercado/*.webp', { query: '?url', import: 'default', eager: true })
const Photo = ({ of, lazy: late }: { of: StallId | 'plaza'; lazy?: boolean }) => <img className="market-photo" src={PHOTOS[`../ui/mercado/${of}.webp`]} width="800" height="480" alt="" loading={late ? 'lazy' : undefined} />

const isSunday = () => new Date().getDay() === 0
const sample = ({ slot, id }: Good) => (SAMPLE[slot] as (id: string) => React.ReactNode)(id)
const motifOf = (motifs: object, { slot, id }: Good): string | undefined => (motifs as Partial<Record<Slot, Record<string, string>>>)[slot]?.[id]

/** Saldo, liga y compras, contando con el modo de prueba. */
function useShop() {
  const [purse, set] = useStored('purse'), [settings, setSettings] = useStored('settings'), testing = isTesting(settings), best = useOpenLeague()
  const mine = testing ? withTrial(purse) : purse
  return { purse, settings, setSettings, testing, best, mine, funds: balance(purse, testing), buy: (id: GoodId) => set(buy(purse, id, { best, testing })), emptyTrial: () => set({ ...purse, trial: [] }) }
}

/** El mercado de la plaza: sus puestos o, con `stall`, el género de uno. `good`: el artículo que se abre al llegar. */
export function Market({ stall, good }: { stall: string; good: string }) {
  const open = STALL_IDS.find((id) => id === stall)
  return open ? <StallScreen key={`${stall}/${good}`} id={open} first={STALLS[open].goods.find((g) => goodIdOf(g) === good.replace('-', '/'))} /> : <Square />
}

function Square() {
  const { t } = useI18n(), { settings, testing, funds, mine, best, emptyTrial, purse } = useShop(), wish = findGood(settings.wish)
  return (
    <Page title={t.market.title} back={href()} action={<PurseButton />}>
      <figure className="market-view"><Photo of="plaza" /><figcaption>{isSunday() ? t.market.sunday : t.market.weekday}</figcaption></figure>
      {wish && !owns(mine, settings.wish!) && <a className="wish" href={wishHref(settings.wish!)}><span className="thumb">{sample(wish.good)}</span><span><small>{t.market.saving}</small><strong>{nameOf(t, wish.good.slot, wish.good.id as PrizeIds[Slot])}</strong><progress value={Math.min(1, funds / wish.good.price)} aria-label={t.market.saving} /><small>{funds < wish.good.price ? t.market.missing(wish.good.price - funds) : t.market.enough}</small></span></a>}
      <ul className="stalls">{STALL_IDS.map((id) => {
        const { keeper, goods } = STALLS[id], have = goods.filter((g) => owns(mine, goodIdOf(g))).length, closed = goods.filter((g) => !onSale(g, best)).length
        return <li key={id}><a href={href('mercado', id)}><Photo of={id} lazy /><span><strong>{t.market.stalls[id].name}</strong><small>{t.market.kept(characterOf(keeper).name)}</small><small>{t.market.have(have, goods.length)}{closed > 0 && `. ${t.market.closed(closed)}`}</small></span><Icon name="adelante" /></a></li>
      })}</ul>
      <p className="note">{t.market.rule}</p>
      {testing && <div className="note trial"><p>{t.market.testing(TEST_FUNDS)}</p>{purse.trial.length > 0 && <button className="btn small" onClick={emptyTrial}>{t.market.emptyTrial}</button>}</div>}
    </Page>
  )
}

/** Dirección de un artículo dentro de su puesto. */
export const wishHref = (id: string) => href('mercado', findGood(id)?.stall ?? '', id.replace('/', '-'))

function StallScreen({ id, first }: { id: StallId; first?: Good }) {
  const { t } = useI18n(), { mine, settings, best, funds } = useShop(), [good, setGood] = useState<Good | null>(first ?? null), unlocked = useUnlocked()
  const { keeper, goods } = STALLS[id], slots = [...new Set(goods.map((g) => g.slot))]
  return (
    <Page title={t.market.stalls[id].name} back={href('mercado')} action={<PurseButton />}>
      <figure className="market-view"><Photo of={id} /><figcaption className="says"><strong>{characterOf(keeper).name}</strong>{t.market.stalls[id].says}</figcaption></figure>
      {slots.map((slot) => <section key={slot}>{slots.length > 1 && <h2>{t.prizes.slots[slot]}</h2>}<ul className="goods">{goods.filter((g) => g.slot === slot).map((g) => {
        const key = goodIdOf(g), have = owns(mine, key), on = have && worn(g.slot, settings[g.slot], unlocked) === g.id, sale = onSale(g, best)
        return (
          <li key={key}><button className={have ? 'have' : sale ? '' : 'later'} onClick={() => setGood(g)}>
            <span className="thumb">{sample(g)}</span><strong>{nameOf(t, g.slot, g.id as PrizeIds[Slot])}</strong>
            {have ? <small className="price-tag"><Icon name="hecho" />{on ? t.prizes.wearing : t.market.yours}</small> : sale ? <span className={`price-tag ${funds < g.price ? 'short' : ''}`}><Pirritas n={g.price} /></span> : <small className="price-tag"><Icon name="candado" />{t.leagues[g.league!].name}</small>}
            {settings.wish === key && !have && <span className="saved-for"><Icon name="chincheta" /></span>}
          </button></li>
        )
      })}</ul></section>)}
      {good && <GoodSheet key={goodIdOf(good)} good={good} onClose={() => setGood(null)} />}
    </Page>
  )
}

/** Un artículo de cerca: probárselo, comprarlo, ponérselo o ahorrar para él. */
function GoodSheet({ good, onClose }: { good: Good; onClose: () => void }) {
  const { t } = useI18n(), { mine, settings, setSettings, best, funds, buy: purchase } = useShop(), unlocked = useUnlocked()
  const id = goodIdOf(good), { slot, price } = good, have = owns(mine, id), on = have && worn(slot, settings[slot], unlocked) === good.id, sale = onSale(good, best), short = price - funds
  const [fresh, setFresh] = useState(false)
  const motif = motifOf(t.prizes.motifs, good), wished = settings.wish === id
  return (
    <Sheet title={nameOf(t, slot, good.id as PrizeIds[Slot])} onClose={onClose}>
      <div className="try"><TryOn good={good} /></div>
      {motif && <p className="lead">{motif}</p>}
      {have ? <>
        {fresh && <p className="bought" role="status">{t.market.bought}</p>}
        {on ? <p className="wearing-it"><Icon name="hecho" />{t.prizes.wearing}{canTakeOff(slot) && <button className="btn small" onClick={() => setSettings({ ...settings, [slot]: null })}>{t.market.takeOff}</button>}</p>
          : <button className="btn primary" onClick={() => setSettings({ ...settings, [slot]: good.id })}>{t.market.wear}</button>}
        <small>{t.market.seen[slot as keyof typeof t.market.seen]}</small>
      </> : <>
        <p className="price"><Pirritas n={price} /><small>{!sale ? t.market.opensAt(t.leagues[good.league!].name) : short > 0 ? t.market.missing(short) : t.market.left(funds - price)}</small></p>
        {sale && short <= 0 && <button className="btn primary" onClick={() => { purchase(id); setFresh(true) }}>{t.market.buy}</button>}
        <button className="btn" aria-pressed={wished} onClick={() => setSettings({ ...settings, wish: wished ? null : id })}><Icon name="chincheta" />{wished ? t.market.unwish : t.market.wish}</button>
        <small>{t.market.seen[slot as keyof typeof t.market.seen]}</small>
      </>}
    </Sheet>
  )
}

/** Cómo te quedaría, antes de comprarlo. */
function TryOn({ good }: { good: Good }) {
  const { t } = useI18n(), [{ table3d, name }] = useStored('settings'), me = useAvatar(), own = useOwn(), who = me ?? own, traits = useTraits(who), [flat, setFlat] = useState(!table3d)
  const { slot, id } = good
  if (slot === 'outfit' && !flat) return <><Suspense fallback={<div className="figura flat">{sample(good)}</div>}><Figura id={who.id} atuendo={id} rasgos={traits} encuadre="medio" label={t.profile.figure(who.name)} onFail={() => setFlat(true)} /></Suspense><small>{t.profile.turn}</small></>
  if (slot === 'frame') return <div className="wall-try"><FramedMe frame={id as PrizeIds['frame']} width={26} /></div>
  if (slot === 'emblem') return <><EmblemArt id={id as PrizeIds['emblem']} /><p className="name-try"><span className="face"><MyPortrait who={who} /></span><strong>{name || t.common.you}</strong><EmblemArt id={id as PrizeIds['emblem']} /></p></>
  return <div className={`close-up of-${slot}`}>{sample(good)}</div>
}

/** El saldo, que abre la bolsa. */
function PurseButton() {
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
