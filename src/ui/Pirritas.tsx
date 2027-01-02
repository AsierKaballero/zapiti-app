import { useI18n } from '../i18n/useI18n'
import { pirritaUrl } from './labrado/chinos'

export const Pirrita = () => <img className="pirrita" src={pirritaUrl()} width="24" height="24" alt="" />
/** Una cantidad con su moneda. */
export function Pirritas({ n, plus }: { n: number; plus?: boolean }) {
  const { t, dates } = useI18n()
  return <span className="pirritas"><Pirrita /><b aria-hidden="true">{plus && '+'}{n.toLocaleString(dates)}</b><span className="sr">{t.market.coins(n)}</span></span>
}
