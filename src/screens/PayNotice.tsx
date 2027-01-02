import { useEffect, useSyncExternalStore } from 'react'
import { tierName, type Messages } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { payNews } from '../market/cashier'
import type { Payment } from '../market/purse'
import { TIERS } from '../ranking/leagues'
import { Pirritas } from '../ui/Pirritas'

function reason(t: Messages, p: Payment): string {
  switch (p.kind) {
    case 'daily': return t.daily.title
    case 'league': return tierName(t, TIERS.find((x) => x.id === p.tier)!)
    case 'feat': return t.logros.feats[p.id].name
    case 'milestone': return t.logros.milestones[p.id].name
  }
}

/** Aviso de lo que se acaba de cobrar, en cualquier pantalla. No tapa ningún botón: los toques lo atraviesan. */
export function PayNotice() {
  const { t, list } = useI18n(), news = useSyncExternalStore(payNews.subscribe, payNews.get)
  useEffect(() => { if (!news.length) return; const id = setTimeout(payNews.clear, 6000); return () => clearTimeout(id) }, [news])
  return <div className="pay-notice" role="status">{news.length > 0 && <p><Pirritas n={news.reduce((n, p) => n + p.amount, 0)} plus /><span>{news.length > 3 ? t.market.manyReasons(news.length) : list(news.map((p) => reason(t, p)))}</span></p>}</div>
}
