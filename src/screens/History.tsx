import { useEffect } from 'react'
import { SKILLS, topRival } from '../ai'
import { href } from '../app/router'
import { REVIEW as T } from '../content/review'
import { gameId, type ArchivedGame } from '../history/archive'
import { addGrades, gradeHand, type Grade } from '../history/review'
import { storage } from '../storage/storage'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'

const NONE: Grade = { decisions: 0, good: 0 }
const shortDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
const percent = (g: Grade) => Math.round((100 * g.good) / g.decisions)
const total = (games: readonly ArchivedGame[]) => games.reduce((acc, g) => addGrades(acc, g.grade ?? NONE), NONE)

/** Valora las partidas pendientes, una mano cada vez para no congelar la pantalla. */
function useGrading(games: readonly ArchivedGame[]) {
  const pending = games.find((g) => !g.grade)
  useEffect(() => {
    if (!pending) return
    let hand = 0
    let grade = NONE
    let timer = 0
    const work = () => {
      if (hand < pending.hands.length) {
        // Una mano ilegible no debe impedir valorar el resto.
        try { grade = addGrades(grade, gradeHand(pending.rules, pending.hands[hand], 0)) } catch { /* registro de otra versión */ }
        hand++
        timer = window.setTimeout(work)
        return
      }
      storage.set('games', storage.get('games').map((g) => (g.at === pending.at ? { ...g, grade } : g)))
    }
    timer = window.setTimeout(work, 50)
    return () => clearTimeout(timer)
  }, [pending])
}

export function History() {
  const [games] = useStored('games')
  useGrading(games)
  if (!games.length) return <Page title={T.title} back={href()}><p className="lead">{T.empty}</p><a className="btn primary" href={href()}>{T.play}</a></Page>

  const all = total(games)
  const recent = total(games.slice(0, 5))
  const before = total(games.slice(5, 10))
  return (
    <Page title={T.title} back={href()}>
      <p className="lead">{T.lead}</p>
      <section className="standing">
        <p className="big">{all.decisions ? `${percent(all)}%` : '…'}</p>
        <div><p><strong>{T.accuracy}</strong></p><p>{T.record(games.filter((g) => g.won).length, games.length)}</p>{games.length >= 10 && recent.decisions > 0 && before.decisions > 0 && <p>{T.progress(percent(recent), percent(before))}</p>}</div>
      </section>
      <ul className="games">
        {games.map((g) => (
          <li key={g.at}><a href={href('repaso', gameId(g))}>
            <span className={`mark ${g.won ? 'us' : 'them'}`} aria-hidden="true" />
            <span className="what"><strong>{g.abandoned ? T.abandoned : g.won ? T.won : T.lost}, {g.rules.chicasToWin > 1 ? g.chicas.join('-') : g.scores.join('-')}</strong><small>{shortDate(g.at)}, {SKILLS[topRival(g.skills)].name}, {T.hands(g.hands.length)}</small></span>
            {g.grade && g.grade.decisions > 0 && <small className="grade">{T.accuracyOf(percent(g.grade))}</small>}
            <Icon name="adelante" />
          </a></li>
        ))}
      </ul>
      <p className="note">{T.note}</p>
    </Page>
  )
}
