import { href } from '../app/router'
import { useI18n } from '../i18n/useI18n'
import { ladder } from '../ranking/ranking'
import { useStored } from '../storage/useStored'
import { Page } from '../ui/bits'

const shortDate = (iso: string, tag: string) => new Date(iso).toLocaleDateString(tag, { day: 'numeric', month: 'short' })

export function Ranking() {
  const { t, dates } = useI18n()
  const [ranking] = useStored('ranking')
  const [games] = useStored('games')
  const [settings] = useStored('settings')
  const rows = ladder(settings.name || t.common.you, ranking.rating)
  const place = rows.findIndex((r) => r.you) + 1
  const won = ranking.matches.filter((m) => m.won).length
  const above = rows[place - 2]
  return (
    <Page title={t.nav.ranking}>
      <section className="standing">
        <p className="big">{t.ranking.place(place)}</p>
        <div><p><strong>{t.ranking.points(ranking.rating)}</strong></p><p>{ranking.matches.length ? t.ranking.record(won, ranking.matches.length) : t.ranking.none}</p>{above && <p>{t.ranking.toPass(above.rating - ranking.rating + 1, above.name)}</p>}</div>
      </section>
      <ol className="ladder">{rows.map((r, i) => <li key={r.name + i} className={r.you ? 'you' : ''}><span>{i + 1}</span><strong>{r.name}</strong><b>{r.rating}</b></li>)}</ol>
      <p className="note">{t.ranking.note}</p>
      {ranking.matches.length > 0 ? (
        <section><h2>{t.ranking.recent}</h2><ul className="matches">{ranking.matches.slice(0, 10).map((m) => <li key={m.at}><span>{shortDate(m.at, dates)}</span><strong>{m.won ? t.ranking.won : t.ranking.lost}</strong><span>{t.skills[m.skill].name}</span><b className={m.won ? 'up' : 'down'}>{m.delta > 0 ? '+' : ''}{m.delta}</b></li>)}</ul>{games.length > 0 && <a className="btn" href={href('historial')}>{t.review.toGames}</a>}</section>
      ) : <a className="btn primary" href={href()}>{t.ranking.playFirst}</a>}
    </Page>
  )
}
