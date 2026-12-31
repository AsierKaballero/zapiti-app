import { useEffect, useMemo, useState } from 'react'
import { go, href } from '../app/router'
import { CHALLENGE_KINDS, CHALLENGE_SKILLS, challengesFor, dayOf, MAX_STARS, seedOf, starsFor, stateOf } from '../challenge/daily'
import { addStars, dailyPoints, FULL_DAY, isDone, liveStreak, openDay, sum } from '../challenge/progress'
import { castFor } from '../content/characters'
import { PLACE_IDS } from '../content/places'
import { earnedFelts, FELT_IDS, FELTS, hasFelt } from '../content/prizes'
import { useI18n } from '../i18n/useI18n'
import { awardPoints } from '../ranking/ranking'
import { storage } from '../storage/storage'
import { useStored } from '../storage/useStored'
import { LocalTable } from '../table'
import { Icon, Page } from '../ui/bits'
import { Retrato } from '../ui/Retrato'
import { stylesOf, TableView, type HandEndInfo } from './table/TableView'

export const Stars = ({ n }: { n: number }) => { const { t } = useI18n(); return <span className="stars" role="img" aria-label={t.daily.stars(n)}>{'★'.repeat(n)}{'☆'.repeat(MAX_STARS - n)}</span> }

/** Portada del reto: qué toca hoy, cómo ha ido y qué premios hay. */
export function Daily() {
  const { t, dates } = useI18n()
  const [saved] = useStored('daily')
  const today = dayOf(new Date())
  const state = openDay(saved, today)
  const done = isDone(state)
  const streak = liveStreak(state, today)
  const [status, setStatus] = useState('')
  const total = sum(state.stars)
  const share = async () => {
    const url = window.location.href.replace(/#.*/, '') + href('reto')
    const text = t.daily.shareText(new Date().toLocaleDateString(dates, { day: 'numeric', month: 'long' }), state.stars.map((n) => '★'.repeat(n) + '☆'.repeat(MAX_STARS - n)).join(' '), `${total}/${FULL_DAY}`, streak)
    try {
      if (navigator.share) await navigator.share({ title: t.daily.title, text, url })
      else { await navigator.clipboard.writeText(`${text}\n${url}`); setStatus(t.scorebook.copied) }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setStatus(t.scorebook.shareFailed)
    }
  }
  return (
    <Page title={t.daily.title} back={href()}>
      <p className="lead">{t.daily.lead}</p>
      <div className="cast">{castFor(seedOf(today)).map((c) => <Retrato key={c.id} who={c} />)}</div>
      <ol className="trials">{CHALLENGE_KINDS.map((kind, i) => <li key={kind} className={i === state.stars.length ? 'next' : ''}><span className="num">{i + 1}</span><span><strong>{t.daily.kinds[kind].name}</strong><small>{t.daily.kinds[kind].goal}</small></span>{i < state.stars.length && <Stars n={state.stars[i]} />}</li>)}</ol>
      {streak > 0 && <p className="streak-line on"><Icon name="racha" /><span>{t.daily.streak(streak)}. {t.daily.best(state.best)}.</span></p>}
      {done ? (
        <section className="panel result">
          <h2>{t.daily.done(total, FULL_DAY)}</h2>
          {dailyPoints(state) > 0 && <p><strong>{t.daily.bonus(dailyPoints(state))}</strong></p>}
          <p>{t.daily.tomorrow}</p>
          <button className="btn primary" onClick={share}><Icon name="compartir" />{t.daily.share}</button>
          <p role="status">{status}</p>
        </section>
      ) : <a className="btn primary" href={href('reto', 'mesa')}>{state.stars.length || state.current ? t.daily.resume : t.daily.start}</a>}
      <section>
        <h2>{t.daily.prizes}</h2>
        <p>{t.daily.prizeHint}</p>
        <ul className="prizes">{FELT_IDS.map((id) => {
          const { goal, need, color } = FELTS[id], won = hasFelt(id, state)
          return goal && <li key={id} className={won ? 'won' : ''}><i style={{ background: color }} /><span><strong>{t.daily.felts[id]}</strong><small>{won ? t.daily.won : t.daily.goals[goal](need)}</small></span>{won && <Icon name="hecho" />}</li>
        })}</ul>
      </section>
    </Page>
  )
}

/** Las manos del reto, una detrás de otra en la misma mesa. */
export function DailyTable() {
  const [day] = useState(() => dayOf(new Date()))
  const [first] = useState(() => openDay(storage.get('daily'), day))
  useEffect(() => { if (isDone(first)) go('reto'); else storage.set('daily', first) }, [first])
  return isDone(first) ? null : <Trials day={day} start={first.stars.length} />
}

function Trials({ day, start }: { day: string; start: number }) {
  const { t } = useI18n()
  const [settings] = useStored('settings')
  const seed = seedOf(day)
  const cast = useMemo(() => castFor(seed), [seed])
  const [index, setIndex] = useState(start)
  const challenge = challengesFor(day)[index]
  const make = (i: number) => {
    const c = challengesFor(day)[i], { current } = storage.get('daily')
    return new LocalTable({ skills: CHALLENGE_SKILLS, styles: stylesOf(cast), seed: seed + i, pace: settings.pace, resume: current?.state ?? stateOf(c), log: current?.log ?? [c.log] })
  }
  const [table, setTable] = useState(() => make(start))
  /** Lo ganado en la mano que acaba de terminar. */
  const [earned, setEarned] = useState<{ stars: number; points: number; prizes: string[] } | null>(null)

  useEffect(() => {
    let last = ''
    return table.subscribe(() => {
      const { view } = table.getSnapshot()
      const progress = `${view.phase}|${view.turn}|${view.bet}|${view.cardCounts.join()}`
      if (progress === last) return
      last = progress
      const before = storage.get('daily')
      // Una mano solo cuenta una vez, aunque la app siga abierta al cambiar de día.
      if (before.day !== day || before.stars.length !== index) return
      if (!view.phase.startsWith('fin')) { storage.set('daily', { ...before, current: { state: table.save(), log: table.log() } }); return }
      const stars = starsFor(challenge, table.log().at(-1)!)
      const after = addStars(before, stars)
      const points = isDone(after) ? dailyPoints(after) : 0
      storage.set('daily', after)
      if (points) storage.set('ranking', awardPoints(storage.get('ranking'), points))
      const old = earnedFelts(before)
      setEarned({ stars, points, prizes: earnedFelts(after).filter((id) => !old.includes(id)).map((id) => t.daily.felts[id]) })
    })
  }, [table, day, index, challenge, t])

  const last = index === CHALLENGE_KINDS.length - 1
  const next = () => {
    if (last) { go('reto'); return }
    setEarned(null); setIndex(index + 1); setTable(make(index + 1))
  }
  const senas = challenge.log.events.flatMap((e) => (e.type === 'sena' ? [`${cast[e.seat - 1].name}, ${t.senas[e.sena].toLowerCase()}`] : []))
  return (
    <TableView
      table={table} skills={CHALLENGE_SKILLS} cast={cast} place={{ id: PLACE_IDS[seed % PLACE_IDS.length] }}
      note={t.daily.handOf(index + 1, CHALLENGE_KINDS.length)}
      brief={`${t.daily.kinds[challenge.kind].goal} ${t.daily.youSaw(senas.join('; '))}`}
      end={(info) => <TrialEnd info={info} earned={earned} fold={challenge.solution === 'retirarse'} last={last} onNext={next} />}
    />
  )
}

function TrialEnd({ info: { lines, retry }, earned, fold, last, onNext }: { info: HandEndInfo; earned: { stars: number; points: number; prizes: string[] } | null; fold: boolean; last: boolean; onNext: () => void }) {
  const { t } = useI18n()
  const stars = earned?.stars ?? 0
  return (
    <div className={`hand-end ${stars ? 'us' : 'them'}`} role="status">
      <h2>{stars ? t.daily.success : t.daily.fail}</h2>
      <Stars n={stars} />
      {!stars && fold && <p>{t.daily.wasFold}</p>}
      {lines}
      {!!earned?.points && <p className="moment"><strong>{t.daily.bonus(earned.points)}</strong></p>}
      {earned?.prizes.map((name) => <p key={name} className="moment"><strong>{t.daily.newPrize(name)}</strong></p>)}
      <div className="controls"><button className="act gold" onClick={onNext} autoFocus>{last ? t.daily.finish : t.daily.next}</button>{retry && <button className="act" onClick={retry}><Icon name="deshacer" />{t.moment.retry}</button>}</div>
    </div>
  )
}
