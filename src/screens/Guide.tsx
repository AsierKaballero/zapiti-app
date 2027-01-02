import { useEffect, useState, useSyncExternalStore } from 'react'
import { go, href } from '../app/router'
import { characterOf } from '../content/characters'
import { styleOf } from '../content/styles'
import { randomSeed } from '../engine'
import { GUIDE, GUIDE_RULES, GUIDE_SKILLS, GUIDE_STYLES, guideLog, guideState, isGuideDone, NO_GUIDE, passHand, type Target } from '../guide/hands'
import { useI18n } from '../i18n/useI18n'
import { storage } from '../storage/storage'
import { useStored } from '../storage/useStored'
import { LocalTable, type TableStyles } from '../table'
import { Icon, Page, Rich } from '../ui/bits'
import { Retrato } from '../ui/Retrato'
import { Cue } from './table/Cue'
import { TableView } from './table/TableView'

/** Vitoria, que ya enseña las señas en las lecciones, es la pareja. */
const CAST = (['bernabe', 'vitoria', 'amparo'] as const).map(characterOf)
const MATE = CAST[1].name
const STYLES = CAST.map((c, i) => ({ ...styleOf(c), play: GUIDE_STYLES[i], sight: null })) as unknown as TableStyles

/** Acceso desde Inicio, mientras no se haya jugado, y desde Aprender. */
export function GuideInvite() {
  const { t } = useI18n()
  const [guide] = useStored('guide')
  const under = guide.next > 0 && !isGuideDone(guide)
  return <a className="guide-card" href={href('guiada')}><span className="num"><Icon name={isGuideDone(guide) ? 'hecho' : 'mano'} /></span><span><strong>{t.guide.title}</strong><small>{under ? t.guide.resume(guide.next + 1) : t.guide.invite}</small></span></a>
}

/** Portada: las siete manos, por dónde vas y, al acabar, qué queda por descubrir. */
export function Guide() {
  const { t } = useI18n()
  const [guide, setGuide] = useStored('guide')
  const done = isGuideDone(guide)
  return (
    <Page title={t.guide.title} back={href('aprender')}>
      {done ? (
        <section className="panel result">
          <h2>{t.guide.done}</h2>
          <p>{t.guide.doneBody(...guide.scores)}</p>
          <p>{t.guide.more}</p>
          <a className="btn primary" href={href()}>{t.guide.play}</a>
          <button className="btn quiet" onClick={() => { setGuide(NO_GUIDE); go('guiada', 'mano') }}>{t.guide.again}</button>
        </section>
      ) : (
        <>
          <p className="lead">{t.guide.lead}</p>
          <p className="note">{t.guide.note}</p>
          <div className="cast">{CAST.map((c) => <Retrato key={c.id} who={c} />)}</div>
          <a className="btn primary" href={href('guiada', 'mano')}>{guide.next ? t.guide.resume(guide.next + 1) : t.guide.start}</a>
        </>
      )}
      <ol className="trials">{GUIDE.map(({ id }, i) => (
        <li key={id} className={i === guide.next ? 'next' : i < guide.next ? 'done' : ''}>
          <span className="num">{i < guide.next ? <Icon name="hecho" /> : i + 1}</span>
          <span><strong>{t.guide.hands[id].name}</strong><small>{t.guide.hands[id].about}</small></span>
          {i < guide.next && <a className="again" href={href('guiada', 'mano', String(i + 1))} aria-label={`${t.daily.repeat}: ${t.guide.hands[id].name}`}><Icon name="deshacer" />{t.daily.repeat}</a>}
        </li>
      ))}</ol>
    </Page>
  )
}

/** Selector de cada sitio que se puede señalar. Lo que no se puede tocar aún no se señala. */
const selectorOf = (at: Target): string =>
  `${'card' in at ? `[data-card="${at.card}"]` : 'seat' in at ? `[data-seat="${at.seat}"] .face` : 'sena' in at ? `[data-sena="${at.sena}"]` : `[data-control="${at.control}"]`}:not(:disabled)`

/** `only`: se repite esa mano, sin tocar el avance. Si no, se sigue por la que toca. */
export function GuideTable({ only }: { only: number | null }) {
  const [settings] = useStored('settings')
  const [first] = useState(() => only ?? storage.get('guide').next)
  const valid = first in GUIDE
  const deal = (index: number) => {
    const log = guideLog(GUIDE[index], index, only === null ? storage.get('guide').scores : [0, 0])
    return new LocalTable({ skills: GUIDE_SKILLS, styles: STYLES, seed: randomSeed(), rules: GUIDE_RULES, pace: settings.pace, resume: guideState(log), log: [log] })
  }
  const [at, setAt] = useState(() => (valid ? { index: first, table: deal(first) } : null))
  useEffect(() => { if (!valid) go('guiada') }, [valid])
  if (!at) return null
  const { index, table } = at
  const sit = (i: number) => setAt({ index: i, table: deal(i) })
  const last = index === GUIDE.length - 1
  const leave = () => {
    if (only !== null) { go('guiada'); return }
    storage.set('guide', passHand(storage.get('guide'), index, table.getSnapshot().view.scores))
    if (last) go('guiada')
    else sit(index + 1)
  }
  return <GuidedHand index={index} table={table} onNext={leave} onRepeat={() => sit(index)} next={only !== null ? 'back' : last ? 'finish' : 'next'} />
}

function GuidedHand({ index, table, next, onNext, onRepeat }: { index: number; table: LocalTable; next: 'back' | 'finish' | 'next'; onNext: () => void; onRepeat: () => void }) {
  const { t } = useI18n()
  const snap = useSyncExternalStore(table.subscribe, table.getSnapshot)
  const hand = GUIDE[index], text = t.guide.hands[hand.id], { events } = table.log()[0]
  const over = snap.view.phase.startsWith('fin')
  const coach = over ? null : hand.coach({ snap, events })
  const { result } = snap.view
  const won = result?.winner === 0, learnt = over && hand.learnt(events)
  // Sin haberlo hecho o sin ganar, lo primero que se ofrece es repetir, pero nadie se queda atascado.
  const good = won && learnt
  return (
    <>
      <TableView
        table={table} skills={GUIDE_SKILLS} cast={CAST} place="bar" counts={false} controls={hand.controls}
        note={t.guide.handOf(index + 1, GUIDE.length)}
        brief={coach && <div className="coach"><strong>{text.name}</strong><p role="status"><Rich>{t.guide.lines[coach.line](MATE)}</Rich></p></div>}
        end={() => (
          <div className={`hand-end ${won ? 'us' : 'them'}`} role="status">
            <h2>{won ? t.table.pointsUs(result.points) : t.table.pointsThem(result!.points)}</h2>
            <p className="lesson-line">{learnt ? text.done : text.missed}</p>
            <div className="controls">
              {!good && <button className="act gold" onClick={onRepeat} autoFocus><Icon name="deshacer" />{t.guide.repeat}</button>}
              <button className={`act ${good ? 'gold' : ''}`} onClick={onNext} autoFocus={good}>{next === 'next' && !good ? t.guide.skip : t.guide[next]}</button>
            </div>
          </div>
        )}
      />
      {coach && snap.canAct && <Cue at={coach.at.map(selectorOf)} />}
    </>
  )
}
