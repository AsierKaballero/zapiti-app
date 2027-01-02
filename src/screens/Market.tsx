import { lazy, Suspense, useMemo, useState } from 'react'
import { href } from '../app/router'
import { characterOf } from '../content/characters'
import { findGood, goodIdOf, STALL_IDS, STALLS, type Good, type StallId } from '../content/market'
import { worn, type PrizeIds, type Slot } from '../content/prizes'
import { isGarment } from '../content/wardrobe'
import { FRAMING } from './Look'
import { useI18n } from '../i18n/useI18n'
import { onSale, owns, TEST_FUNDS } from '../market/purse'
import { useAvatar, useOutfit, useOwn, useTraits } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { useUnlocked } from '../storage/useUnlocked'
import { Icon, Page, Sheet } from '../ui/bits'
import { EmblemArt } from '../ui/Emblem'
import { FramedMe } from '../ui/Framed'
import { MyPortrait } from '../ui/MyPortrait'
import { Pirritas } from '../ui/Pirritas'
import { Live } from './market/Live'
import { isSunday, Photo } from './market/photos'
import { Deal, PurseButton, useShop, wishHref } from './market/shop'
import { Strip } from './market/Strip'
import { nameOf, SAMPLE } from './Prizes'

const Figura = lazy(() => import('../escena/Figura'))
const sample = ({ slot, id }: Good) => (SAMPLE[slot] as (id: string) => React.ReactNode)(id)

/**
 * El mercado de la plaza. Con la mesa en 3D puesta se pasea por él (`market/Live.tsx`); si no, o si el teléfono no puede, va en lista.
 * `stall`: el puesto en el que se está. `good`: el artículo que se mira.
 */
export function Market({ stall, good }: { stall: string; good: string }) {
  const [settings] = useStored('settings'), [failed, setFailed] = useState(false)
  const open = STALL_IDS.find((id) => id === stall), first = open && STALLS[open].goods.find((g) => goodIdOf(g) === good.replace('-', '/'))
  if (settings.table3d && !settings.marketList && !failed) return <Live stall={open ?? null} good={first ?? null} onFail={() => setFailed(true)} />
  return open ? <StallScreen key={`${stall}/${good}`} id={open} first={first} /> : <Square canWalk={settings.table3d && !failed} />
}

function Square({ canWalk }: { canWalk: boolean }) {
  const { t } = useI18n(), { settings, setSettings, testing, funds, mine, best, emptyTrial, purse } = useShop(), wish = findGood(settings.wish)
  return (
    <Page title={t.market.title} back={href()} action={<PurseButton />}>
      <figure className="market-view"><Photo of="plaza" /><figcaption>{isSunday() ? t.market.sunday : t.market.weekday}</figcaption></figure>
      {canWalk && <button className="btn primary" onClick={() => setSettings({ ...settings, marketList: false })}><Icon name="mapa" />{t.market.live.walk}</button>}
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
      {good && <GoodSheet stall={id} good={good} onPick={setGood} onClose={() => setGood(null)} />}
    </Page>
  )
}

/** Un artículo de cerca: probárselo, el trato y los demás del puesto. */
function GoodSheet({ stall, good, onPick, onClose }: { stall: StallId; good: Good; onPick: (g: Good) => void; onClose: () => void }) {
  const { t } = useI18n()
  return <Sheet title={nameOf(t, good.slot, good.id as PrizeIds[Slot])} onClose={onClose}><div className="try"><TryOn good={good} /></div><Deal key={goodIdOf(good)} good={good} /><Strip stall={stall} good={good} onPick={onPick} /></Sheet>
}

/** Cómo te quedaría, antes de comprarlo. */
function TryOn({ good }: { good: Good }) {
  const { t } = useI18n(), [{ table3d, name }] = useStored('settings'), me = useAvatar(), own = useOwn(), who = me ?? own, traits = useTraits(who), on = useOutfit(), [flat, setFlat] = useState(!table3d)
  const { slot, id } = good, dressed = useMemo(() => (slot === 'outfit' ? { outfit: id } : { ...on, [slot]: id }), [on, slot, id])
  if ((slot === 'outfit' || isGarment(slot)) && !flat) return <><Suspense fallback={<div className="figura flat">{sample(good)}</div>}><Figura id={who.id} ropa={dressed} rasgos={traits} encuadre={FRAMING[slot]} label={t.profile.figure(who.name)} onFail={() => setFlat(true)} /></Suspense><small>{t.profile.turn}</small></>
  if (slot === 'frame') return <div className="wall-try"><FramedMe frame={id as PrizeIds['frame']} width={26} /></div>
  if (slot === 'emblem') return <><EmblemArt id={id as PrizeIds['emblem']} /><p className="name-try"><span className="face"><MyPortrait who={who} /></span><strong>{name || t.common.you}</strong><EmblemArt id={id as PrizeIds['emblem']} /></p></>
  return <div className={`close-up of-${slot}`}>{sample(good)}</div>
}

