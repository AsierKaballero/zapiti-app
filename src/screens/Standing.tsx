import { tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { nextTier, tierOf, tierProgress } from '../ranking/leagues'
import { START_RATING } from '../ranking/ranking'
import { useStored } from '../storage/useStored'
import { LeagueBadge } from '../ui/LeagueBadge'

/** Liga, puntuación y lo que falta para subir. */
export function Standing() {
  const { t } = useI18n()
  const [ranking] = useStored('ranking')
  const tier = tierOf(ranking), next = nextTier(tier)
  return (
    <section className="standing">
      <LeagueBadge tier={tier} />
      <div>
        <h2>{tierName(t, tier)}</h2>
        <p><strong>{t.ranking.points(ranking.rating)}</strong></p>
        {next && <progress value={tierProgress(tier, ranking.rating, START_RATING)} aria-label={t.ranking.toward(tierName(t, next))} />}
        <p>{next ? t.ranking.missing(next.from - ranking.rating, tierName(t, next)) : t.ranking.summit}</p>
      </div>
    </section>
  )
}
