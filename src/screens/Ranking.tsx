import { SKILLS } from '../ai'
import { href } from '../app/router'
import { ladder } from '../ranking/ranking'
import { useStored } from '../storage/useStored'
import { Page } from '../ui/bits'

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

export function Ranking() {
  const [ranking] = useStored('ranking')
  const [games] = useStored('games')
  const [settings] = useStored('settings')
  const rows = ladder(settings.name, ranking.rating)
  const place = rows.findIndex((r) => r.you) + 1
  const won = ranking.matches.filter((m) => m.won).length
  const above = rows[place - 2]
  return (
    <Page title="Ranking">
      <section className="standing">
        <p className="big">{place}º</p>
        <div><p><strong>{ranking.rating} puntos</strong></p><p>{ranking.matches.length ? `${won} ganadas de ${ranking.matches.length}` : 'Todavía no has jugado ninguna partida'}</p>{above && <p>A {above.rating - ranking.rating + 1} de adelantar a {above.name}</p>}</div>
      </section>
      <ol className="ladder">{rows.map((r, i) => <li key={r.name + i} className={r.you ? 'you' : ''}><span>{i + 1}</span><strong>{r.name}</strong><b>{r.rating}</b></li>)}</ol>
      <p className="note">Es una clasificación local con vecinos ficticios. Ganar a rivales más difíciles da más puntos, y abandonar cuenta como derrota.</p>
      {ranking.matches.length > 0 ? (
        <section><h2>Últimas partidas</h2><ul className="matches">{ranking.matches.slice(0, 10).map((m) => <li key={m.at}><span>{shortDate(m.at)}</span><strong>{m.won ? 'Ganada' : 'Perdida'}</strong><span>{SKILLS[m.skill].name}</span><b className={m.won ? 'up' : 'down'}>{m.delta > 0 ? '+' : ''}{m.delta}</b></li>)}</ul>{games.length > 0 && <a className="btn" href={href('historial')}>Repasar partidas</a>}</section>
      ) : <a className="btn primary" href={href()}>Jugar la primera</a>}
    </Page>
  )
}
