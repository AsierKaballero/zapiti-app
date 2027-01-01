import { useState } from 'react'
import { go, href } from '../app/router'
import { recordScored } from '../achievements/milestones'
import { BETS } from '../engine'
import { useI18n } from '../i18n/useI18n'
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
  const { t } = useI18n()
  const [history] = useStored('history')
  const events = [...new Set(history.map((m) => m.event).filter(Boolean))]
  const [names, setNames] = useState<[string, string]>(['', ''])
  const [chicas, setChicas] = useState<1 | 2>(2)
  const [event, setEvent] = useState('')
  const [teaching, setTeaching] = useState(false)
  const start = () => onStart({
    id: crypto.randomUUID().slice(0, 8), startedAt: new Date().toISOString(), finishedAt: null,
    names: [names[0].trim() || t.common.us, names[1].trim() || t.common.them], target: 30, chicasToWin: chicas, event: event.trim(), entries: [], teaching,
  })
  return (
    <Page title={t.nav.scorebook}>
      <p className="lead">{t.scorebook.lead}</p>
      <form className="form" onSubmit={(e) => { e.preventDefault(); start() }}>
        {([0, 1] as const).map((i) => <label key={i}>{i ? t.scorebook.second : t.scorebook.first}<input value={names[i]} maxLength={24} placeholder={i ? t.common.them : t.common.us} onChange={(e) => setNames(i ? [names[0], e.target.value] : [e.target.value, names[1]])} /></label>)}
        <Segmented label={t.scorebook.matchIs} value={chicas} onChange={setChicas} options={[{ value: 1, label: t.scorebook.one }, { value: 2, label: t.scorebook.two }]} />
        <label>{t.scorebook.event}<input value={event} maxLength={40} list="torneos" placeholder={t.scorebook.eventExample} onChange={(e) => setEvent(e.target.value)} /></label>
        <datalist id="torneos">{events.map((x) => <option key={x} value={x} />)}</datalist>
        <label className="tick"><input type="checkbox" checked={teaching} onChange={(e) => setTeaching(e.target.checked)} />{t.scorebook.teaching}</label>
        <button className="btn primary">{t.scorebook.start}</button>
      </form>
      {events.map((x) => <Tournament key={x} name={x} matches={history} />)}
      {history.length > 0 && <section><h2>{t.scorebook.saved}</h2><ul className="saved">{history.map((m) => <li key={m.id}><a href={href('partida', encodeMatch(m))}><MatchLine match={m} /></a></li>)}</ul></section>}
    </Page>
  )
}

function Tournament({ name, matches }: { name: string; matches: readonly Match[] }) {
  const { t } = useI18n()
  return (
    <section><h2>{name}</h2>
      <div className="scroll"><table><thead><tr><th>{t.scorebook.pair}</th><th>{t.scorebook.played}</th><th>{t.scorebook.won}</th><th>{t.scorebook.chicas}</th></tr></thead>
        <tbody>{standings(matches, name).map((s) => <tr key={s.name}><td>{s.name}</td><td>{s.played}</td><td>{s.won}</td><td>{s.chicasFor}–{s.chicasAgainst}</td></tr>)}</tbody></table></div>
    </section>
  )
}

function MatchLine({ match }: { match: Match }) {
  const { dates } = useI18n()
  const score = tally(match)
  return (
    <span className="match-line">
      <span className={score.winner === 0 ? 'win' : ''}>{match.names[0]}</span><b>{score.chicas[0]}–{score.chicas[1]}</b><span className={score.winner === 1 ? 'win' : ''}>{match.names[1]}</span>
      <small>{new Date(match.startedAt).toLocaleDateString(dates, { day: 'numeric', month: 'long', year: 'numeric' })}{match.event && `, ${match.event}`}</small>
    </span>
  )
}

function Live({ match, setMatch }: { match: Match; setMatch: (m: Match | null) => void }) {
  const [history, setHistory] = useStored('history')
  const [deeds, setDeeds] = useStored('deeds')
  const [sheet, setSheet] = useState<'reglas' | 'salir' | null>(null)
  const { t } = useI18n()
  const score = tally(match)
  const add = (team: 0 | 1, points: number) => setMatch({ ...match, entries: [...match.entries, { team, points }] })
  const finish = () => {
    const done = { ...match, finishedAt: new Date().toISOString() }
    const all = [done, ...history]
    setHistory(all)
    setDeeds(recordScored(deeds, done, all))
    setMatch(null)
    go('partida', encodeMatch(done))
  }
  return (
    <div className="page live">
      <header className="page-head"><h1>{match.event || t.scorebook.live}</h1><button className="btn small" onClick={() => setSheet('reglas')}>{t.nav.rules}</button></header>
      <div className="score-pair">
        {([0, 1] as const).map((team) => (
          <section key={team} className={score.winner === team ? 'winner' : ''}>
            <h2>{match.names[team]}</h2>
            <p className="chicas-won">{t.common.chicas(score.chicas[team])}</p>
            <p className="big">{score.scores[team]}</p>
            <Coins points={score.scores[team]} />
            <p className="half">{score.scores[team] === match.target - 1 ? t.common.alVer : score.scores[team] > 15 ? t.common.buenos(score.scores[team] - 15) : t.common.malos(score.scores[team])}</p>
            {score.winner === null && <div className="add">{[1, 2, ...BETS.slice(1)].map((p) => <button key={p} onClick={() => add(team, p)} aria-label={t.scorebook.add(p, match.names[team])}>+{p}</button>)}</div>}
          </section>
        ))}
      </div>
      {score.finished.length > 0 && <p className="finished">{t.scorebook.finished}: {score.finished.map((f) => f.join('–')).join(', ')}</p>}
      <div className="row">
        <button className="btn" disabled={!match.entries.length} onClick={() => setMatch({ ...match, entries: match.entries.slice(0, -1) })}><Icon name="deshacer" />{t.scorebook.undo}</button>
        {score.winner !== null ? <button className="btn primary" onClick={finish}>{t.scorebook.save}</button> : <button className="btn quiet" onClick={() => setSheet('salir')}>{t.scorebook.end}</button>}
      </div>
      {sheet === 'reglas' && <Sheet title={t.scorebook.reference} onClose={() => setSheet(null)}><Reference embedded /></Sheet>}
      {sheet === 'salir' && <Sheet title={t.scorebook.endTitle} onClose={() => setSheet(null)}><p>{t.scorebook.endBody}</p><div className="stack"><button className="btn primary" onClick={finish} disabled={!match.entries.length}>{t.scorebook.saveAsIs}</button><button className="btn danger" onClick={() => setMatch(null)}>{t.scorebook.deleteMatch}</button></div></Sheet>}
    </div>
  )
}

/** Partida abierta desde el registro o desde un enlace compartido. */
export function SharedMatch({ code }: { code: string }) {
  const { t } = useI18n()
  const [history, setHistory] = useStored('history')
  const [deeds, setDeeds] = useStored('deeds')
  const [status, setStatus] = useState('')
  const match = decodeMatch(code)
  if (!match) return <Page title={t.scorebook.broken} back={href('anotador')}><p>{t.scorebook.brokenBody}</p></Page>
  const score = tally(match)
  const saved = history.some((m) => m.id === match.id)
  const share = async () => {
    const url = window.location.href
    const text = `Zápiti: ${match.names[0]} ${score.chicas[0]}–${score.chicas[1]} ${match.names[1]}`
    try {
      if (navigator.share) await navigator.share({ title: t.scorebook.shareTitle, text, url })
      else { await navigator.clipboard.writeText(`${text}\n${url}`); setStatus(t.scorebook.copied) }
      // Solo cuenta lo que has apuntado o guardado tú.
      if (saved) setDeeds({ ...deeds, shared: deeds.shared + 1 })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setStatus(t.scorebook.shareFailed)
    }
  }
  return (
    <Page title={score.winner === null ? t.scorebook.unfinished : t.scorebook.winner(match.names[score.winner])} back={href('anotador')}>
      <div className="result-card"><MatchLine match={match} />
        <ul>{score.finished.map((f, i) => <li key={i}>{t.scorebook.chicaNth(i + 1)}<b>{f[0]}–{f[1]}</b></li>)}{score.winner === null && <li>{t.scorebook.inPlay}<b>{score.scores[0]}–{score.scores[1]}</b></li>}</ul></div>
      <div className="row">
        <button className="btn primary" onClick={share}><Icon name="compartir" />{t.scorebook.share}</button>
        {saved ? <button className="btn danger" onClick={() => { setHistory(history.filter((m) => m.id !== match.id)); go('anotador') }}>{t.scorebook.remove}</button> : <button className="btn" onClick={() => setHistory([match, ...history])}>{t.scorebook.keep}</button>}
      </div>
      <p role="status">{status}</p>
    </Page>
  )
}
