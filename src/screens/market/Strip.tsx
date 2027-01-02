import { useEffect, useRef } from 'react'
import { goodIdOf, STALLS, type Good, type StallId } from '../../content/market'
import type { PrizeIds, Slot } from '../../content/prizes'
import { useI18n } from '../../i18n/useI18n'
import { onSale, owns } from '../../market/purse'
import { Icon } from '../../ui/bits'
import { nameOf, SAMPLE } from '../Prizes'
import { useShop } from './shop'

/** El artículo de al lado en su puesto. Del último se pasa al primero. */
export function besideGood(stall: StallId, good: Good, step: 1 | -1): Good {
  const goods: readonly Good[] = STALLS[stall].goods, i = goods.findIndex((g) => goodIdOf(g) === goodIdOf(good))
  return goods[(i + step + goods.length) % goods.length]
}

/** Todo el género del puesto en una tira, para pasar de una cosa a otra sin volver al mostrador. Se desliza y deja en el centro lo que se mira. */
export function Strip({ stall, good, onPick }: { stall: StallId; good: Good; onPick: (g: Good) => void }) {
  const { t } = useI18n(), { mine, best } = useShop(), list = useRef<HTMLUListElement>(null), first = useRef(true), on = goodIdOf(good), goods: readonly Good[] = STALLS[stall].goods
  useEffect(() => {
    const ul = list.current!, li = ul.querySelector<HTMLElement>('[aria-current]')!.parentElement!
    ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: first.current || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); first.current = false
  }, [on])
  return (
    <ul className="strip" ref={list} aria-label={t.market.stalls[stall].name}>{goods.map((g, i) => {
      const id = goodIdOf(g), have = owns(mine, id)
      return (
        <li key={id} className={i && goods[i - 1].slot !== g.slot ? 'other' : ''}>
          <button aria-current={id === on || undefined} aria-label={nameOf(t, g.slot, g.id as PrizeIds[Slot])} onClick={() => onPick(g)}>
            <span className="thumb">{(SAMPLE[g.slot] as (id: string) => React.ReactNode)(g.id)}</span>{(have || !onSale(g, best)) && <Icon name={have ? 'hecho' : 'candado'} />}
          </button>
        </li>
      )
    })}</ul>
  )
}
