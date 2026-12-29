import { useState } from 'react'
import { go, href } from '../app/router'
import { BETS } from '../engine'
import { decodeMatch, encodeMatch, standings, tally, type Match } from '../scorebook/scorebook'
import { useStored } from '../storage/useStored'
import { Icon, Page, Segmented, Sheet } from '../ui/bits'
import { Coins } from '../ui/Coins'
import { Reference } from './Reference'

export function Scorebook() {
  const [match, setMatch] = useStored('match')
  return match ? <Live match={match} setMatch={setMatch} /> : <Start onStart={setMatch} />
}

function Start({ onStart }: { onStart: (m: Match) => void }) {
  const [history] = useStored('history')
  const events = [...new Set(history.map((m) => m.event).filter(Boolean))]
  const [names, setNames] = useState<[string, string]>(['', ''])
  const [chicas, setChicas] = useState<1 | 2>(2)
  const [event, setEvent] = useState('')
  const start = () => onStart({
    id: crypto.randomUUID().slice(0, 8), startedAt: new Date().toISOString(), finishedAt: null,
    names: [names[0].trim() || 'Nosotros', names[1].trim() || 'Ellos'], target: 30, chicasToWin: chicas, event: event.trim(), entries: [],
  })
  return (
    <Page title="Anotador">
      <p className="lead">Lleva la cuenta de una partida de verdad y guárdala o compártela al acabar.</p>
      <form className="form" onSubmit={(e) => { e.preventDefault(); start() }}>
        {([0, 1] as const).map((i) => <label key={i}>{i ? 'Pareja rival' : 'Primera pareja'}<input value={names[i]} maxLength={24} placeholder={i ? 'Ellos' : 'Nosotros'} onChange={(e) => setNames(i ? [names[0], e.target.value] : [e.target.value, names[1]])} /></label>)}
        <Segmented label="La partida es" value={chicas} onChange={setChicas} options={[{ value: 1, label: 'A una chica' }, { value: 2, label: 'A dos ganadas' }]} />
        <label>Torneo (opcional)<input value={event} maxLength={40} list="torneos" placeholder="Fiestas de agosto" onChange={(e) => setEvent(e.target.value)} /></label>
        <datalist id="torneos">{events.map((x) => <option key={x} value={x} />)}</datalist>
        <button className="btn primary">Empezar a anotar</button>
      </form>
      {events.map((x) => <Tournament key={x} name={x} matches={history} />)}
      {history.length > 0 && <section><h2>Partidas guardadas</h2><ul className="saved">{history.map((m) => <li key={m.id}><a href={href('partida', encodeMatch(m))}><MatchLine match={m} /></a></li>)}</ul></section>}
    </Page>
  )
}

function Tournament({ name, matches }: { name: string; matches: readonly Match[] }) {
  return (
    <section><h2>{name}</h2>
      <div className="scroll"><table><thead><tr><th>Pareja</th><th>Jug.</th><th>Gan.</th><th>Chicas</th></tr></thead>
        <tbody>{standings(matches, name).map((s) => <tr key={s.name}><td>{s.name}</td><td>{s.played}</td><td>{s.won}</td><td>{s.chicasFor}–{s.chicasAgainst}</td></tr>)}</tbody></table></div>
    </section>
  )
}

function MatchLine({ match }: { match: Match }) {
  const t = tally(match)
  return (
    <span className="match-line">
      <span className={t.winner === 0 ? 'win' : ''}>{match.names[0]}</span><b>{t.chicas[0]}–{t.chicas[1]}</b><span className={t.winner === 1 ? 'win' : ''}>{match.names[1]}</span>
      <small>{new Date(match.startedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}{match.event && `, ${match.event}`}</small>
    </span>
  )
}

function Live({ match, setMatch }: { match: Match; setMatch: (m: Match | null) => void }) {
  const [history, setHistory] = useStored('history')
  const [sheet, setSheet] = useState<'reglas' | 'salir' | null>(null)
  const t = tally(match)
  const add = (team: 0 | 1, points: number) => setMatch({ ...match, entries: [...match.entries, { team, points }] })
  const finish = () => {
    const done = { ...match, finishedAt: new Date().toISOString() }
    setHistory([done, ...history])
    setMatch(null)
    go('partida', encodeMatch(done))
  }
  return (
    <div className="page live">
      <header className="page-head"><h1>{match.event || 'Partida en directo'}</h1><button className="btn small" onClick={() => setSheet('reglas')}>Reglas</button></header>
      <div className="score-pair">
        {([0, 1] as const).map((team) => (
          <section key={team} className={t.winner === team ? 'winner' : ''}>
            <h2>{match.names[team]}</h2>
            <p className="chicas-won">{t.chicas[team]} {t.chicas[team] === 1 ? 'chica' : 'chicas'}</p>
            <p className="big">{t.scores[team]}</p>
            <Coins points={t.scores[team]} />
            <p className="half">{t.scores[team] === match.target - 1 ? 'Al ver' : t.scores[team] > 15 ? `${t.scores[team] - 15} buenos` : `${t.scores[team]} malos`}</p>
            {t.winner === null && <div className="add">{[1, 2, ...BETS.slice(1).map((b) => b.value)].map((p) => <button key={p} onClick={() => add(team, p)} aria-label={`Sumar ${p} a ${match.names[team]}`}>+{p}</button>)}</div>}
          </section>
        ))}
      </div>
      {t.finished.length > 0 && <p className="finished">Chicas jugadas: {t.finished.map((f) => f.join('–')).join(', ')}</p>}
      <div className="row">
        <button className="btn" disabled={!match.entries.length} onClick={() => setMatch({ ...match, entries: match.entries.slice(0, -1) })}><Icon name="deshacer" />Deshacer</button>
        {t.winner !== null ? <button className="btn primary" onClick={finish}>Guardar partida</button> : <button className="btn quiet" onClick={() => setSheet('salir')}>Terminar</button>}
      </div>
      {sheet === 'reglas' && <Sheet title="Consulta" onClose={() => setSheet(null)}><Reference embedded /></Sheet>}
      {sheet === 'salir' && <Sheet title="¿Terminar la partida?" onClose={() => setSheet(null)}><p>Todavía no hay ganador. Puedes guardarla como está o borrarla.</p><div className="stack"><button className="btn primary" onClick={finish} disabled={!match.entries.length}>Guardar sin acabar</button><button className="btn danger" onClick={() => setMatch(null)}>Borrar la partida</button></div></Sheet>}
    </div>
  )
}

/** Partida abierta desde el registro o desde un enlace compartido. */
export function SharedMatch({ code }: { code: string }) {
  const [history, setHistory] = useStored('history')
  const [status, setStatus] = useState('')
  const match = decodeMatch(code)
  if (!match) return <Page title="Enlace incompleto" back={href('anotador')}><p>No se puede leer esta partida. Pide que te envíen el enlace otra vez.</p></Page>
  const t = tally(match)
  const saved = history.some((m) => m.id === match.id)
  const share = async () => {
    const url = window.location.href
    const text = `Zápiti: ${match.names[0]} ${t.chicas[0]}–${t.chicas[1]} ${match.names[1]}`
    try {
      if (navigator.share) await navigator.share({ title: 'Partida de Zápiti', text, url })
      else { await navigator.clipboard.writeText(`${text}\n${url}`); setStatus('Enlace copiado') }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setStatus('No se ha podido compartir. Copia la dirección del navegador.')
    }
  }
  return (
    <Page title={t.winner === null ? 'Partida sin acabar' : `Gana ${match.names[t.winner]}`} back={href('anotador')}>
      <div className="result-card"><MatchLine match={match} />
        <ul>{t.finished.map((f, i) => <li key={i}>{i + 1}ª chica<b>{f[0]}–{f[1]}</b></li>)}{t.winner === null && <li>En juego<b>{t.scores[0]}–{t.scores[1]}</b></li>}</ul></div>
      <div className="row">
        <button className="btn primary" onClick={share}><Icon name="compartir" />Compartir</button>
        {saved ? <button className="btn danger" onClick={() => { setHistory(history.filter((m) => m.id !== match.id)); go('anotador') }}>Borrar</button> : <button className="btn" onClick={() => setHistory([match, ...history])}>Guardar en mi registro</button>}
      </div>
      <p role="status">{status}</p>
    </Page>
  )
}
