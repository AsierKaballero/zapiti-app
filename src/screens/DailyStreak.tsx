import { href } from '../app/router'
import { CHALLENGE_KINDS, dayOf } from '../challenge/daily'
import { dayStatus, FULL_DAY, isDone, liveStreak, openDay, sum } from '../challenge/progress'
import { nextStreakFelt } from '../content/prizes'
import { useI18n } from '../i18n/useI18n'
import { useProgress } from '../storage/useProgress'
import { useStored } from '../storage/useStored'
import { Icon } from '../ui/bits'

function useToday() {
  const [saved] = useStored('daily')
  const today = dayOf(new Date())
  const daily = openDay(saved, today)
  return { daily, status: dayStatus(daily, today), streak: liveStreak(daily, today) }
}

const Flame = ({ streak }: { streak: number }) => <span className={`flame ${streak ? '' : 'off'}`}><Icon name="racha" /><b>{streak}</b></span>

/** Acceso al reto en Inicio. Llama la atención mientras hoy falte algo por hacer y se calma después. */
export function DailyCard() {
  const { t } = useI18n()
  const { daily, status, streak } = useToday()
  const done = isDone(daily)
  return (
    <a className={`daily-card ${done ? 'calm' : ''}`} href={href('reto')}>
      <Flame streak={streak} />
      <span><strong>{t.daily.title}</strong><small>{done && status === 'sumado' ? t.daily.done(sum(daily.stars), FULL_DAY) : t.daily.status[status]}</small></span>
      <span className="pips" aria-hidden="true">{CHALLENGE_KINDS.map((kind, i) => <i key={kind} className={i < daily.stars.length ? (daily.stars[i] ? 'won' : 'lost') : ''} />)}</span>
    </a>
  )
}

/** Apartado del Ranking con la racha de retos y el próximo premio. */
export function StreakPanel() {
  const { t } = useI18n()
  const { daily, status, streak } = useToday()
  const felt = nextStreakFelt(useProgress())
  return (
    <section className="daily-streak">
      <h2>{t.daily.streakTitle}</h2>
      <div className="top"><Flame streak={streak} /><span><strong>{t.daily.days(streak)}</strong><span>{t.daily.best(daily.best)}</span><span>{t.prizes.goals.total(daily.total)}</span></span></div>
      <p>{t.daily.status[status]}.</p>
      {felt && <div className="goal"><progress value={streak / felt.need} aria-label={t.prizes.goals.streak(felt.need)} /><small>{t.daily.toPrize(felt.need - streak, t.prizes.names.felt[felt.id])}</small></div>}
      {!isDone(daily) && <a className="btn" href={href('reto')}>{t.daily.go}</a>}
    </section>
  )
}
