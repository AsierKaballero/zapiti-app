import { FELT_IDS, FELTS, hasFelt } from '../content/prizes'
import { useI18n } from '../i18n/useI18n'
import { useStored } from '../storage/useStored'
import { Icon } from '../ui/bits'

/** Tapetes que se ganan con el reto diario. */
export function Prizes() {
  const { t } = useI18n()
  const [daily] = useStored('daily')
  return (
    <section>
      <h2>{t.daily.prizes}</h2>
      <p>{t.daily.prizeHint}</p>
      <ul className="prizes">{FELT_IDS.map((id) => {
        const { goal, need, color } = FELTS[id], won = hasFelt(id, daily)
        return goal && <li key={id} className={won ? 'won' : ''}><i style={{ background: color }} /><span><strong>{t.daily.felts[id]}</strong><small>{won ? t.daily.won : t.daily.goals[goal](need)}</small></span>{won && <Icon name="hecho" />}</li>
      })}</ul>
    </section>
  )
}
