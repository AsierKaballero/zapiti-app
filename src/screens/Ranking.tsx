import { SKILLS } from '../ai'
import { href } from '../app/router'
import { LEAGUE_TEXT, tierName } from '../content/leagues'
import { compareTiers, LEAGUES, nextTier, TIERS, tierAt, tierOf, tierProgress } from '../ranking/leagues'
import { ladder, START_RATING } from '../ranking/ranking'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'
import { LeagueBadge } from '../ui/LeagueBadge'

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

export function Ranking() {
  const [ranking] = useStored('ranking')
  const [settings] = useStored('settings')
  const rows = ladder(settings.name, ranking.rating)
  const place = rows.findIndex((r) => r.you) + 1
  const won = ranking.matches.filter((m) => m.won).length
  const above = rows[place - 2]
  const tier = tierOf(ranking)
  const best = tierOf({ rating: ranking.rating, tier: ranking.best })
  const next = nextTier(tier)
  const progress = tierProgress(tier, ranking.rating, START_RATING)
  return (
    <Page title="Ranking">
      <section className="standing">
        <LeagueBadge tier={tier} />
        <div>
          <h2>{tierName(tier)}</h2>
          <p><strong>{ranking.rating} puntos</strong></p>
          {next && <progress value={progress} aria-label={`Camino hacia ${tierName(next)}`} />}
          <p>{next ? `Te faltan ${next.from - ranking.rating} para ${tierName(next)}` : 'Has llegado a la cumbre'}</p>
        </div>
      </section>
      <p className="lead">{ranking.matches.length ? `${won} ganadas de ${ranking.matches.length}.` : 'Todavía no has jugado ninguna partida.'}{compareTiers(best, tier) > 0 && ` Tu mejor liga: ${tierName(best)}.`}</p>
      {ranking.bestStreak > 0 && <p className={`streak-line ${ranking.streak > 1 ? 'on' : ''}`}><Icon name="racha" /><span>Racha: <strong>{ranking.streak}</strong>. Tu mejor racha: <strong>{ranking.bestStreak}</strong>.</span></p>}
      <section>
        <h2>Las ligas</h2>
        <ol className="leagues">
          {LEAGUES.map(({ id, from }) => {
            const { name, about } = LEAGUE_TEXT[id]
            const here = tier.league === id
            return (
              <li key={id} className={here ? 'here' : ''} aria-current={here || undefined}>
                <LeagueBadge tier={TIERS.find((t) => t.league === id)!} plain />
                <span><strong>{name}</strong>{about && <small>{about}</small>}</span>
                <b>{from[0] || 'Salida'}</b>
              </li>
            )
          })}
        </ol>
        <p className="note">Subes al llegar a los puntos de la siguiente. Si acabas de subir, una sola derrota no te baja. Ganar a rivales más difíciles da más puntos, y abandonar cuenta como derrota.</p>
      </section>
      <section>
        <h2>Clasificación</h2>
        <p>Vas {place}º{above && `, a ${above.rating - ranking.rating + 1} puntos de adelantar a ${above.name}`}.</p>
        <ol className="ladder">{rows.map((r, i) => <li key={r.name + i} className={r.you ? 'you' : ''}><span>{i + 1}</span><LeagueBadge tier={r.you ? tier : tierAt(r.rating)} /><strong>{r.name}</strong><b>{r.rating}</b></li>)}</ol>
        <p className="note">Es una clasificación local con vecinos ficticios.</p>
      </section>
      {ranking.matches.length > 0 ? (
        <section><h2>Últimas partidas</h2><ul className="matches">{ranking.matches.slice(0, 10).map((m) => <li key={m.at}><span>{shortDate(m.at)}</span><strong>{m.won ? 'Ganada' : 'Perdida'}</strong><span>{SKILLS[m.skill].name}</span><b className={m.won ? 'up' : 'down'}>{m.delta > 0 ? '+' : ''}{m.delta}</b></li>)}</ul></section>
      ) : <a className="btn primary" href={href()}>Jugar la primera</a>}
    </Page>
  )
}
