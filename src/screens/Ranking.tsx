import { href } from '../app/router'
import { characterOf } from '../content/characters'
import { joinedIn } from '../content/neighbours'
import { tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { compareTiers, LEAGUES, TIERS, tierAt, tierOf } from '../ranking/leagues'
import { ladder, playedIn } from '../ranking/ranking'
import { worn } from '../content/prizes'
import { useStored } from '../storage/useStored'
import { useUnlocked } from '../storage/useUnlocked'
import { Icon, Page } from '../ui/bits'
import { MyEmblem } from '../ui/Emblem'
import { LeagueBadge } from '../ui/LeagueBadge'
import { StreakPanel } from './DailyStreak'
import { Standing } from './Standing'

const shortDate = (iso: string, tag: string) => new Date(iso).toLocaleDateString(tag, { day: 'numeric', month: 'short' })

export function Ranking() {
  const { t, dates, list } = useI18n()
  const [ranking] = useStored('ranking')
  const [games] = useStored('games')
  const [settings] = useStored('settings')
  const title = worn('title', settings.title, useUnlocked())
  const rows = ladder(settings.name || t.common.you, ranking.rating)
  const place = rows.findIndex((r) => r.you) + 1
  const above = rows[place - 2]
  const tier = tierOf(ranking)
  const best = tierOf({ rating: ranking.rating, tier: ranking.best })
  return (
    <Page title={t.nav.ranking}>
      <Standing />
      <p className="lead">{ranking.matches.length ? t.ranking.record(ranking.totals.won, playedIn(ranking.totals)) : t.ranking.none}{compareTiers(best, tier) > 0 && `. ${t.ranking.bestLeague(tierName(t, best))}`}</p>
      {ranking.bestStreak > 0 && <p className={`streak-line ${ranking.streak > 1 ? 'on' : ''}`}><Icon name="racha" /><span>{t.ranking.streak}: <strong>{ranking.streak}</strong>. {t.ranking.bestStreak}: <strong>{ranking.bestStreak}</strong>.</span></p>}
      <StreakPanel />
      <a className="btn" href={href('perfil')}><Icon name="perfil" />{t.profile.title}</a>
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
        <ol className="ladder">{rows.map((r, i) => <li key={r.name + i} className={r.you ? 'you' : ''}><span>{i + 1}</span><LeagueBadge tier={r.you ? tier : tierAt(r.rating)} /><strong>{r.name}{r.you && <> <MyEmblem /></>}{r.you && title && <small>{t.prizes.names.title[title]}</small>}</strong><b>{r.rating}</b></li>)}</ol>
        <p className="note">{t.ranking.note}</p>
      </section>
      {ranking.matches.length > 0 ? (
        <section><h2>{t.ranking.recent}</h2><ul className="matches">{ranking.matches.slice(0, 10).map((m) => <li key={m.at}><span>{shortDate(m.at, dates)}</span><strong>{m.won ? t.ranking.won : t.ranking.lost}</strong><span>{t.skills[m.skill].name}</span><b className={m.won ? 'up' : 'down'}>{m.delta > 0 ? '+' : ''}{m.delta}</b></li>)}</ul>{games.length > 0 && <a className="btn" href={href('historial')}>{t.review.toGames}</a>}</section>
      ) : <a className="btn primary" href={href()}>{t.ranking.playFirst}</a>}
    </Page>
  )
}
