import { href } from '../app/router'
import { characterOf } from '../content/characters'
import { joinedIn } from '../content/neighbours'
import { tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { compareTiers, LEAGUES, nextTier, TIERS, tierAt, tierOf, tierProgress } from '../ranking/leagues'
import { ladder, START_RATING } from '../ranking/ranking'
import { worn } from '../content/prizes'
import { useProgress } from '../storage/useProgress'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'
import { LeagueBadge } from '../ui/LeagueBadge'
import { StreakPanel } from './DailyStreak'

const shortDate = (iso: string, tag: string) => new Date(iso).toLocaleDateString(tag, { day: 'numeric', month: 'short' })

export function Ranking() {
  const { t, dates, list } = useI18n()
  const [ranking] = useStored('ranking')
  const [games] = useStored('games')
  const [settings] = useStored('settings')
  const title = worn('title', settings.title, useProgress())
  const rows = ladder(settings.name || t.common.you, ranking.rating)
  const place = rows.findIndex((r) => r.you) + 1
  const won = ranking.matches.filter((m) => m.won).length
  const above = rows[place - 2]
  const tier = tierOf(ranking)
  const best = tierOf({ rating: ranking.rating, tier: ranking.best })
  const next = nextTier(tier)
  const progress = tierProgress(tier, ranking.rating, START_RATING)
  return (
    <Page title={t.nav.ranking}>
      <section className="standing">
        <LeagueBadge tier={tier} />
        <div>
          <h2>{tierName(t, tier)}</h2>
          <p><strong>{t.ranking.points(ranking.rating)}</strong></p>
          {next && <progress value={progress} aria-label={t.ranking.toward(tierName(t, next))} />}
          <p>{next ? t.ranking.missing(next.from - ranking.rating, tierName(t, next)) : t.ranking.summit}</p>
        </div>
      </section>
      <p className="lead">{ranking.matches.length ? t.ranking.record(won, ranking.matches.length) : t.ranking.none}{compareTiers(best, tier) > 0 && `. ${t.ranking.bestLeague(tierName(t, best))}`}</p>
      {ranking.bestStreak > 0 && <p className={`streak-line ${ranking.streak > 1 ? 'on' : ''}`}><Icon name="racha" /><span>{t.ranking.streak}: <strong>{ranking.streak}</strong>. {t.ranking.bestStreak}: <strong>{ranking.bestStreak}</strong>.</span></p>}
      <StreakPanel />
      <a className="btn" href={href('logros')}><Icon name="estrella" />{t.logros.title}</a>
      <section>
        <h2>{t.ranking.leagues}</h2>
        <ol className="leagues">
          {LEAGUES.map(({ id, from }) => {
            const { name, about } = t.leagues[id]
            const here = tier.league === id
            return (
              <li key={id} className={here ? 'here' : ''} aria-current={here || undefined}>
                <LeagueBadge tier={TIERS.find((x) => x.league === id)!} plain />
                <span><strong>{name}</strong>{about && <small>{about}</small>}{joinedIn(id).length > 0 && <small>{t.logros.joins(list(joinedIn(id).map((c) => characterOf(c).name)))}</small>}</span>
                <b>{from[0] || t.ranking.start}</b>
              </li>
            )
          })}
        </ol>
        <p className="note">{t.ranking.leaguesNote}</p>
      </section>
      <section>
        <h2>{t.ranking.ladder}</h2>
        <p>{t.ranking.place(place)}{above && `. ${t.ranking.toPass(above.rating - ranking.rating + 1, above.name)}`}</p>
        <ol className="ladder">{rows.map((r, i) => <li key={r.name + i} className={r.you ? 'you' : ''}><span>{i + 1}</span><LeagueBadge tier={r.you ? tier : tierAt(r.rating)} /><strong>{r.name}{r.you && title && <small>{t.prizes.names.title[title]}</small>}</strong><b>{r.rating}</b></li>)}</ol>
        <p className="note">{t.ranking.note}</p>
      </section>
      {ranking.matches.length > 0 ? (
        <section><h2>{t.ranking.recent}</h2><ul className="matches">{ranking.matches.slice(0, 10).map((m) => <li key={m.at}><span>{shortDate(m.at, dates)}</span><strong>{m.won ? t.ranking.won : t.ranking.lost}</strong><span>{t.skills[m.skill].name}</span><b className={m.won ? 'up' : 'down'}>{m.delta > 0 ? '+' : ''}{m.delta}</b></li>)}</ul>{games.length > 0 && <a className="btn" href={href('historial')}>{t.review.toGames}</a>}</section>
      ) : <a className="btn primary" href={href()}>{t.ranking.playFirst}</a>}
    </Page>
  )
}
