import { useMemo, useState } from 'react'
import { go, href } from '../app/router'
import { LESSONS } from '../content/lessons'
import { createRandom, randomSeed, strength, type CardId } from '../engine'
import { buildSteps } from '../learn/generators'
import type { Step } from '../learn/types'
import { useStored } from '../storage/useStored'
import { Icon, Page, Rich } from '../ui/bits'
import { PlayingCard } from '../ui/PlayingCard'
import { VisualView } from '../ui/Visuals'

export function Learn() {
  const [done] = useStored('lessons')
  const next = LESSONS.find((l) => !done.includes(l.id))
  return (
    <Page title="Aprender">
      <p className="lead">{next ? 'Ocho lecciones de un par de minutos. Al terminar podrás sentarte en cualquier mesa.' : 'Has completado todas las lecciones. Los ejercicios cambian cada vez, así que puedes repetirlas para practicar.'}</p>
      <ol className="lessons">
        {LESSONS.map((l, i) => (
          <li key={l.id}>
            <a href={href('leccion', l.id)} className={l === next ? 'next' : done.includes(l.id) ? 'done' : ''}>
              <span className="num">{done.includes(l.id) ? <Icon name="hecho" /> : i + 1}</span>
              <span><strong>{l.title}</strong><small>{l.summary}</small></span>
            </a>
          </li>
        ))}
      </ol>
    </Page>
  )
}

export function LessonScreen({ id }: { id: string }) {
  const index = LESSONS.findIndex((l) => l.id === id)
  const lesson = LESSONS[index]
  const steps = useMemo(() => (lesson ? buildSteps(lesson, createRandom(randomSeed())) : []), [lesson])
  const [at, setAt] = useState(0)
  const [done, setDone] = useStored('lessons')
  if (!lesson) return <Page title="No existe esa lección" back={href('aprender')}><p>Vuelve a la lista de lecciones.</p></Page>

  if (at === steps.length) {
    const following = LESSONS[index + 1]
    return (
      <div className="page lesson-end">
        <VisualView visual={{ kind: 'sena', sena: 'cuatro' }} />
        <h1>{following ? 'Lección aprendida' : 'Ya sabes jugar al Zápiti'}</h1>
        <p>{following ? `Lo siguiente: ${following.title.toLowerCase()}.` : 'Solo falta sentarse a la mesa.'}</p>
        {following ? <a className="btn primary" href={href('leccion', following.id)}>Siguiente lección</a> : <a className="btn primary" href={href()}>Jugar una partida</a>}
        <a className="btn quiet" href={href('aprender')}>Volver a las lecciones</a>
      </div>
    )
  }

  const advance = () => {
    if (at === steps.length - 1 && !done.includes(id)) setDone([...done, id])
    setAt(at + 1)
  }
  return (
    <div className="page lesson">
      <header className="lesson-head">
        <button className="icon-btn" onClick={() => go('aprender')} aria-label="Salir de la lección"><Icon name="cerrar" /></button>
        <progress max={steps.length} value={at} aria-label="Progreso de la lección" />
      </header>
      <StepView key={at} step={steps[at]} onNext={advance} />
    </div>
  )
}

function StepView({ step, onNext }: { step: Step; onNext: () => void }) {
  switch (step.kind) {
    case 'info':
      return (
        <>
          <div className="step"><h1>{step.title}</h1>{step.visual && <VisualView visual={step.visual} />}{step.body.map((p) => <p key={p}><Rich>{p}</Rich></p>)}</div>
          <footer className="step-foot"><button className="btn primary" onClick={onNext}>Continuar</button></footer>
        </>
      )
    case 'choice': return <Choice step={step} onNext={onNext} />
    case 'card': return <CardChoice step={step} onNext={onNext} />
    case 'order': return <Order step={step} onNext={onNext} />
  }
}

function Feedback({ ok, why, onNext }: { ok: boolean; why: string; onNext: () => void }) {
  return (
    <footer className={`step-foot feedback ${ok ? 'ok' : 'ko'}`} role="status">
      <p><strong>{ok ? '¡Eso es!' : 'No es así.'}</strong> {why}</p>
      <button className="btn primary" onClick={onNext} autoFocus>Continuar</button>
    </footer>
  )
}

const mark = (picked: boolean, right: boolean, answered: boolean) => (!answered ? '' : right ? 'right' : picked ? 'wrong' : 'dim')

function Choice({ step, onNext }: { step: Extract<Step, { kind: 'choice' }>; onNext: () => void }) {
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

function CardChoice({ step, onNext }: { step: Extract<Step, { kind: 'card' }>; onNext: () => void }) {
  const [picked, setPicked] = useState<CardId | null | undefined>(undefined)
  const answered = picked !== undefined
  return (
    <>
      <div className="step">
        <h1>{step.question}</h1>
        <div className="card-options">{step.options.map((c) => <button key={c} disabled={answered} className={mark(picked === c, c === step.answer, answered)} onClick={() => setPicked(c)}><PlayingCard card={c} /></button>)}</div>
        {step.tie && <div className="options"><button disabled={answered} className={mark(picked === null, step.answer === null, answered)} onClick={() => setPicked(null)}>Empatan las más altas</button></div>}
      </div>
      {answered && <Feedback ok={picked === step.answer} why={step.why} onNext={onNext} />}
    </>
  )
}

function Order({ step, onNext }: { step: Extract<Step, { kind: 'order' }>; onNext: () => void }) {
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
