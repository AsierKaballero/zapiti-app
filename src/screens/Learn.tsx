import { useMemo, useRef, useState } from 'react'
import { go, href } from '../app/router'
import { createRandom, randomSeed, strength, type CardId } from '../engine'
import { useI18n } from '../i18n/useI18n'
import { buildSteps } from '../learn/generators'
import type { Step } from '../learn/types'
import { useStored } from '../storage/useStored'
import { Icon, Page, Rich } from '../ui/bits'
import { PlayingCard } from '../ui/PlayingCard'
import { GuideInvite } from './Guide'
import { VisualView } from '../ui/Visuals'

export function Learn() {
  const { t, lessons } = useI18n()
  const [done] = useStored('lessons')
  const next = lessons.find((l) => !done.includes(l.id))
  return (
    <Page title={t.nav.learn}>
      <p className="lead">{next ? t.learn.lead : t.learn.allDone}</p>
      <ol className="lessons">
        {lessons.map((l, i) => (
          <li key={l.id}>
            <a href={href('leccion', l.id)} className={l === next ? 'next' : done.includes(l.id) ? 'done' : ''}>
              <span className="num">{done.includes(l.id) ? <Icon name="hecho" /> : i + 1}</span>
              <span><strong>{l.title}</strong><small>{l.summary}</small></span>
            </a>
          </li>
        ))}
      </ol>
      <GuideInvite />
    </Page>
  )
}

export function LessonScreen({ id }: { id: string }) {
  const { t, lessons } = useI18n()
  const index = lessons.findIndex((l) => l.id === id)
  const lesson = lessons[index]
  const steps = useMemo(() => (lesson ? buildSteps(t, lesson, createRandom(randomSeed())) : []), [t, lesson])
  const [at, setAt] = useState(0)
  const [done, setDone] = useStored('lessons')
  const [quiz, setQuiz] = useStored('quiz')
  const failed = useRef(false)
  if (!lesson) return <Page title={t.learn.missing} back={href('aprender')}><p>{t.learn.missingBody}</p></Page>

  if (at === steps.length) {
    const following = lessons[index + 1]
    const graduated = !following && lessons.every((l) => done.includes(l.id))
    return (
      <div className="page lesson-end">
        <VisualView visual={{ kind: 'sena', sena: 'cuatro' }} />
        <h1>{following ? t.learn.learnt : t.learn.ready}</h1>
        <p>{following ? t.learn.upNext(following.title) : t.learn.justSit}</p>
        {graduated && <a className="diploma" href={href('logros')}><Icon name="estrella" />{t.logros.reached(t.logros.milestones.diploma.name)}</a>}
        {following ? <a className="btn primary" href={href('leccion', following.id)}>{t.learn.nextLesson}</a> : <a className="btn primary" href={href()}>{t.learn.playNow}</a>}
        <a className="btn quiet" href={href('aprender')}>{t.learn.toLessons}</a>
      </div>
    )
  }

  const advance = (ok = true) => {
    if (!ok) failed.current = true
    if (at === steps.length - 1) {
      if (!done.includes(id)) setDone([...done, id])
      if (!failed.current && !quiz.includes(id)) setQuiz([...quiz, id])
    }
    setAt(at + 1)
  }
  return (
    <div className="page lesson">
      <header className="lesson-head">
        <button className="icon-btn" onClick={() => go('aprender')} aria-label={t.learn.exit}><Icon name="cerrar" /></button>
        <progress max={steps.length} value={at} aria-label={t.learn.progress} />
      </header>
      <StepView key={at} step={steps[at]} onNext={advance} />
    </div>
  )
}

function StepView({ step, onNext }: { step: Step; onNext: (ok?: boolean) => void }) {
  const { t } = useI18n()
  switch (step.kind) {
    case 'info':
      return (
        <>
          <div className="step"><h1>{step.title}</h1>{step.visual && <VisualView visual={step.visual} />}{step.body.map((p) => <p key={p}><Rich>{p}</Rich></p>)}</div>
          <footer className="step-foot"><button className="btn primary" onClick={() => onNext()}>{t.common.next}</button></footer>
        </>
      )
    case 'choice': return <Choice step={step} onNext={onNext} />
    case 'card': return <CardChoice step={step} onNext={onNext} />
    case 'order': return <Order step={step} onNext={onNext} />
  }
}

function Feedback({ ok, why, onNext }: { ok: boolean; why: string; onNext: (ok: boolean) => void }) {
  const { t } = useI18n()
  return (
    <footer className={`step-foot feedback ${ok ? 'ok' : 'ko'}`} role="status">
      <p><strong>{ok ? t.learn.right : t.learn.wrong}</strong> {why}</p>
      <button className="btn primary" onClick={() => onNext(ok)} autoFocus>{t.common.next}</button>
    </footer>
  )
}

const mark = (picked: boolean, right: boolean, answered: boolean) => (!answered ? '' : right ? 'right' : picked ? 'wrong' : 'dim')

function Choice({ step, onNext }: { step: Extract<Step, { kind: 'choice' }>; onNext: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <>
      <div className="step">
        <h1>{step.question}</h1>
        {step.visual && <VisualView visual={step.visual} />}
        <div className="options">{step.options.map((o, i) => <button key={o} disabled={picked !== null} className={mark(picked === i, i === step.answer, picked !== null)} onClick={() => setPicked(i)}>{o}</button>)}</div>
      </div>
      {picked !== null && <Feedback ok={picked === step.answer} why={step.why} onNext={onNext} />}
    </>
  )
}

function CardChoice({ step, onNext }: { step: Extract<Step, { kind: 'card' }>; onNext: (ok: boolean) => void }) {
  const { t } = useI18n()
  const [picked, setPicked] = useState<CardId | null | undefined>(undefined)
  const answered = picked !== undefined
  return (
    <>
      <div className="step">
        <h1>{step.question}</h1>
        <div className="card-options">{step.options.map((c) => <button key={c} disabled={answered} className={mark(picked === c, c === step.answer, answered)} onClick={() => setPicked(c)}><PlayingCard card={c} /></button>)}</div>
        {step.tie && <div className="options"><button disabled={answered} className={mark(picked === null, step.answer === null, answered)} onClick={() => setPicked(null)}>{t.learn.topTie}</button></div>}
      </div>
      {answered && <Feedback ok={picked === step.answer} why={step.why} onNext={onNext} />}
    </>
  )
}

function Order({ step, onNext }: { step: Extract<Step, { kind: 'order' }>; onNext: (ok: boolean) => void }) {
  const [chosen, setChosen] = useState<CardId[]>([])
  const answered = chosen.length === step.cards.length
  const ok = chosen.every((c, i) => i === 0 || strength(chosen[i - 1]) > strength(c))
  return (
    <>
      <div className="step">
        <h1>{step.question}</h1>
        <div className="card-options four">
          {step.cards.map((c) => {
            const at = chosen.indexOf(c)
            return <button key={c} disabled={answered} className={at >= 0 ? 'chosen' : ''} onClick={() => setChosen(at >= 0 ? chosen.filter((x) => x !== c) : [...chosen, c])}><PlayingCard card={c} />{at >= 0 && <span className="badge">{at + 1}</span>}</button>
          })}
        </div>
      </div>
      {answered && <Feedback ok={ok} why={step.why} onNext={onNext} />}
    </>
  )
}
