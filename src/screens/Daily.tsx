import { useEffect, useState, type ReactNode } from 'react'
import { go, href } from '../app/router'
import { CHALLENGE_KINDS, CHALLENGE_SKILLS, challengesFor, dayOf, MAX_STARS, seedOf, starsFor, stateOf } from '../challenge/daily'
import { addStars, dailyPoints, FULL_DAY, isDone, liveStreak, openDay, sum, type DailyState } from '../challenge/progress'
import { characterOf } from '../content/characters'
import { seatCast } from '../content/neighbours'
import { VARIANTS } from '../content/places'
import { progressFrom } from '../achievements/progress'
import { newExpressions } from '../content/expressions'
import { newPrizes, type Won } from '../content/prizes'
import { createRandom } from '../engine'
import { useI18n } from '../i18n/useI18n'
import { awardPoints } from '../ranking/ranking'
import { storage } from '../storage/storage'
import { useStored } from '../storage/useStored'
import { LocalTable, type ExpressionId } from '../table'
import { Icon, Page } from '../ui/bits'
import { Retrato } from '../ui/Retrato'
import { Prizes } from './Prizes'
import { stylesOf, TableView, type HandEndInfo } from './table/TableView'
import { NewExpressions } from './Expressions'
import { NewPrizes } from './Prizes'

export const Stars = ({ n }: { n: number }) => { const { t } = useI18n(); return <span className="stars" role="img" aria-label={t.daily.stars(n)}>{'★'.repeat(n)}{'☆'.repeat(MAX_STARS - n)}</span> }

/** El reto es igual para todo el mundo, así que se juega con quienes todos conocen: los de la primera liga. */
const castToday = (day: string) => seatCast('bronce', 'bronce', createRandom(seedOf(day))).map(characterOf)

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
      <p className="note">{t.daily.rule}</p>
      <div className="cast">{castToday(today).map((c) => <Retrato key={c.id} who={c} />)}</div>
      <ol className="trials">{CHALLENGE_KINDS.map((kind, i) => <li key={kind} className={i === state.stars.length ? 'next' : ''}><span className="num">{i + 1}</span><span><strong>{t.daily.kinds[kind].name}</strong><small>{t.daily.kinds[kind].goal}</small></span>{i < state.stars.length && <span className="side"><Stars n={state.stars[i]} /><a className="again" href={href('reto', 'repetir', String(i + 1))} aria-label={`${t.daily.repeat}: ${t.daily.kinds[kind].name}`}><Icon name="deshacer" />{t.daily.repeat}</a></span>}</li>)}</ol>
      {state.stars.length > 0 && <p className="hint">{t.daily.repeatHint}</p>}
      {streak > 0 && <p className="streak-line on"><Icon name="racha" /><span>{t.daily.streak(streak)}. {t.daily.best(state.best)}.</span></p>}
      {done ? (
        <section className="panel result">
          <h2>{t.daily.done(total, FULL_DAY)}</h2>
          {dailyPoints(state) > 0 && <p><strong>{t.daily.bonus(dailyPoints(state))}</strong></p>}
          <p>{total ? t.daily.tomorrow : `${t.daily.status.fallado}.`}</p>
          <button className="btn primary" onClick={share}><Icon name="compartir" />{t.daily.share}</button>
          <p role="status">{status}</p>
        </section>
      ) : <a className="btn primary" href={href('reto', 'mesa')}>{state.stars.length || state.current ? t.daily.resume : t.daily.start}</a>}
      <Prizes />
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

/** La mesa de una mano del reto, con lo que hay que hacer y lo que ya has visto. */
function TrialTable({ day, index, table, intro, end }: { day: string; index: number; table: LocalTable; intro?: string; end: (info: HandEndInfo) => ReactNode }) {
  const { t } = useI18n()
  const seed = seedOf(day), cast = castToday(day), { kind, log } = challengesFor(day)[index]
  const senas = log.events.flatMap((e) => (e.type === 'sena' ? [`${cast[e.seat - 1].name}, ${t.senas[e.sena].toLowerCase()}`] : []))
  return (
    <TableView
      table={table} skills={CHALLENGE_SKILLS} cast={cast} place={VARIANTS[seed % VARIANTS.length]}
      note={t.daily.handOf(index + 1, CHALLENGE_KINDS.length)}
      brief={`${intro ? `${intro} ` : ''}${t.daily.kinds[kind].goal} ${t.daily.youSaw(senas.join('; '))}`}
      end={end}
    />
  )
}

/** Mesa de una mano del día, desde el principio o desde donde se dejó. */
function tableFor(day: string, index: number, pace: number, saved?: DailyState['current']): LocalTable {
  const seed = seedOf(day), challenge = challengesFor(day)[index]
  return new LocalTable({ skills: CHALLENGE_SKILLS, styles: stylesOf(castToday(day)), seed: seed + index, pace, resume: saved?.state ?? stateOf(challenge), log: saved?.log ?? [challenge.log] })
}

/** Repite una mano ya jugada hoy. No guarda nada: vale siempre el primer resultado. */
export function DailyRepeat({ index }: { index: number }) {
  const { t } = useI18n()
  const [settings] = useStored('settings')
  const [day] = useState(() => dayOf(new Date()))
  const first = openDay(storage.get('daily'), day).stars[index] as number | undefined
  const [table, setTable] = useState(() => (first === undefined ? null : tableFor(day, index, settings.pace)))
  useEffect(() => { if (!table) go('reto') }, [table])
  if (!table || first === undefined) return null
  return <TrialTable day={day} index={index} table={table} intro={t.daily.repeating} end={({ lines }) => <RepeatEnd stars={() => starsFor(challengesFor(day)[index], table.log().at(-1)!)} first={first} lines={lines} onAgain={() => setTable(tableFor(day, index, settings.pace))} />} />
}

function RepeatEnd({ stars: count, first, lines, onAgain }: { stars: () => number; first: number; lines: ReactNode; onAgain: () => void }) {
  const { t } = useI18n()
  const [stars] = useState(count)
  return (
    <div className={`hand-end ${stars ? 'us' : 'them'}`} role="status">
      <h2>{stars ? t.daily.success : t.daily.fail}</h2>
      <Stars n={stars} />
      <p>{t.daily.kept}</p>
      <Stars n={first} />
      {lines}
      <div className="controls"><button className="act gold" onClick={() => go('reto')} autoFocus>{t.daily.backToDaily}</button><button className="act" onClick={onAgain}><Icon name="deshacer" />{t.moment.again}</button></div>
    </div>
  )
}

interface Earned { stars: number; points: number; prizes: Won[]; expressions: readonly ExpressionId[]; streak: number }

function Trials({ day, start }: { day: string; start: number }) {
  const [settings] = useStored('settings')
  const [index, setIndex] = useState(start)
  const challenge = challengesFor(day)[index]
  const make = (i: number) => tableFor(day, i, settings.pace, storage.get('daily').current)
  const [table, setTable] = useState(() => make(start))
  /** Lo ganado en la mano que acaba de terminar. */
  const [earned, setEarned] = useState<Earned | null>(null)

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
      const now = progressFrom((key) => storage.get(key))
      setEarned({ stars, points, streak: after.last === before.last ? 0 : after.streak, prizes: newPrizes({ ...now, daily: before }, now), expressions: newExpressions({ ...now, daily: before }, now) })
    })
  }, [table, day, index, challenge])

  const last = index === CHALLENGE_KINDS.length - 1
  const next = () => {
    if (last) { go('reto'); return }
    setEarned(null); setIndex(index + 1); setTable(make(index + 1))
  }
  return <TrialTable day={day} index={index} table={table} end={(info) => <TrialEnd info={info} earned={earned} fold={challenge.solution === 'retirarse'} last={last} onNext={next} />} />
}

function TrialEnd({ info: { lines, retry }, earned, fold, last, onNext }: { info: HandEndInfo; earned: Earned | null; fold: boolean; last: boolean; onNext: () => void }) {
  const { t } = useI18n()
  const stars = earned?.stars ?? 0
  return (
    <div className={`hand-end ${stars ? 'us' : 'them'}`} role="status">
      <h2>{stars ? t.daily.success : t.daily.fail}</h2>
      <Stars n={stars} />
      {!stars && fold && <p>{t.daily.wasFold}</p>}
      {lines}
      {!!earned?.streak && <p className="moment streak-line on"><Icon name="racha" /><strong>{t.daily.dayCounts(earned.streak)}</strong></p>}
      {!!earned?.points && <p className="moment"><strong>{t.daily.bonus(earned.points)}</strong></p>}
      {earned && <><NewPrizes prizes={earned.prizes} /><NewExpressions ids={earned.expressions} /></>}
      <div className="controls"><button className="act gold" onClick={onNext} autoFocus>{last ? t.daily.finish : t.daily.next}</button>{retry && <button className="act" onClick={retry}><Icon name="deshacer" />{t.moment.retry}</button>}</div>
    </div>
  )
}
