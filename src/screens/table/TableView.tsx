import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { advise, topRival, type TableSkills } from '../../ai'
import { knows } from '../../achievements/dossier'
import { href } from '../../app/router'
import { betTexts } from '../../content/cantos'
import type { CharacterSpec } from '../../content/characters'
import type { Variant } from '../../content/places'
import { lookOf, worn } from '../../content/prizes'
import { sightOf } from '../../content/partners'
import { styleOf } from '../../content/styles'
import type { ControlId } from '../../guide/hands'
import type { HandLog } from '../../history/log'
import { cardWithArticle } from '../../i18n'
import { useI18n } from '../../i18n/useI18n'
import { useSierraCards } from '../../storage/useDeck'
import { useAvatar, useOutfit, useTraits } from '../../storage/useAvatar'
import { useGifts } from '../../storage/useGifts'
import { useStored } from '../../storage/useStored'
import { useUnlocked } from '../../storage/useUnlocked'
import { EXPRESSIONS, finale, LocalTable, type TableSnapshot, type TableStyles } from '../../table'
import { Icon, Sheet } from '../../ui/bits'
import { Coins } from '../../ui/Coins'
import { Reference } from '../Reference'
import { Controls, type Tray } from './Controls'
import { HandCards } from './HandCards'
import { RoundDots, SeatView, Status, Trick } from './Seats'
import { StoryLines } from './StoryLines'
import { useDossier } from './useDossier'
import { useFelt } from './useFelt'
import { useStory, type Story } from './useStory'
import { useTableSound } from './useTableSound'
import { TreatArt } from '../../ui/TreatArt'
import { boastOf, expressionOf, sayingOf, tellOf } from './voice'

const NOBODY = { id: 'propio', name: '' } as const
const Escena = lazy(() => import('../../escena/Escena'))
/** Si la mesa en 3D no se puede descargar o falla, se juega en la plana. */
class SinEscena extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export const stylesOf = (cast: readonly CharacterSpec[]): TableStyles => cast.map((who) => ({ ...styleOf(who), sight: sightOf(who.id) })) as unknown as TableStyles

export interface HandEndInfo { snap: TableSnapshot; story: Story | null; lines: ReactNode; retry: (() => void) | null }

interface Props {
  table: LocalTable
  skills: TableSkills
  cast: readonly CharacterSpec[]
  place: Variant
  /** Bajo lo que vale la mano: reparto, número de reto… */
  note?: string | null
  /** Aviso sobre las cartas mientras se juega. */
  brief?: ReactNode
  /** Botones que se enseñan. Sin decirlo, todos. */
  controls?: readonly ControlId[]
  /** Falso si lo que pasa no debe apuntarse en las fichas de los personajes. */
  counts?: boolean
  /** Se apunta lo averiguado de cualquiera, aunque no haya llegado a tu liga: así es en la gira. */
  anyone?: boolean
  /** Se ha pedido un consejo. */
  onAdvice?: () => void
  /** Qué se enseña al acabar una mano. */
  end: (info: HandEndInfo) => ReactNode
}

/**
 * La mesa tal como se ve y se toca. No sabe si es una partida o un reto: quien la usa
 * guarda el avance y decide qué viene después de cada mano.
 */
export function TableView({ table, skills, cast, place, note, brief, controls, counts = true, anyone, onAdvice, end }: Props) {
  const [settings] = useStored('settings')
  const progress = useUnlocked()
  const { t } = useI18n()
  const bets = betTexts(settings.cantos, t)
  const [paused, setPaused] = useState(false)
  const [tray, setTray] = useState<Tray>(null)
  const [tip, setTip] = useState<{ at: string; text: string } | null>(null)
  /** Repetición de una jugada: una mesa aparte, desde esa misma situación, que no cuenta para nada. */
  const [practice, setPractice] = useState<{ table: LocalTable; story: Story } | null>(null)
  const active = practice?.table ?? table
  const snap = useSyncExternalStore(active.subscribe, active.getSnapshot)
  const { view } = snap
  const [scene, setScene] = useState<'cargando' | 'lista' | 'no'>(settings.table3d ? 'cargando' : 'no')
  const felt = lookOf('felt', settings.felt, progress), back = lookOf('back', settings.back, progress)
  const me = useAvatar(), outfit = useOutfit(), traits = useTraits(me ?? NOBODY)
  const propio = useMemo(() => (me ? { id: me.id, atuendo: outfit, rasgos: traits } : null), [me, outfit, traits])
  /** Al empezar una partida se te ve de frente; el reloj espera a que la cámara vuelva a su sitio. */
  const [opening, setOpening] = useState(() => !!me && settings.table3d && view.handNumber <= 1 && view.cardCounts.every((n) => n === 3) && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => { if (!opening || scene === 'cargando') return; const id = setTimeout(() => setOpening(false), scene === 'no' ? 0 : 2400); return () => clearTimeout(id) }, [opening, scene])
  const feltRef = useFelt(felt, scene === 'no')
  /** Como los regalos: no cambia en mitad de la partida. */
  const [celebration] = useState(() => worn('celebration', settings.celebration, progress)!)
  /** Los que había al sentarse: un regalo nuevo no vuelve a montar la mesa. */
  const earned = useGifts(), [gifts] = useState(earned), [sierra] = useState(useSierraCards())
  const hit = useTableSound(snap, scene === 'no', gifts)
  const onHit = useRef(hit)
  useEffect(() => { onHit.current = hit })

  useEffect(() => {
    if (paused || scene === 'cargando' || opening) return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      // En segundo plano el reloj se frena: la partida espera.
      active.tick(Math.min(250, now - last))
      last = now
    }, 60)
    return () => clearInterval(timer)
  }, [active, paused, scene, opening])

  const names = [settings.name || t.common.you, ...cast.map((c) => c.name)]
  const allowed = (when: typeof settings.tips, easy: boolean) => when === 'siempre' || (when === 'aprendiz' && easy)
  const cry = snap.bubbles.find((b) => 'bet' in b)
  // El consejo vale para una situación concreta: al cambiar, desaparece solo.
  const moment = `${view.handNumber}|${view.phase}|${view.turn}|${view.bet}|${view.cardCounts.join()}`
  const askTip = () => {
    const advice = advise(view, snap.seen)
    if (!advice) return
    if (!practice) onAdvice?.()
    const what = 'card' in advice ? t.advice.play(cardWithArticle(t, advice.card)) : t.advice[advice.answer]
    setTip({ at: moment, text: `${what} ${t.advice.chance(Math.round(advice.chance * 10))}` })
  }

  const over = view.phase.startsWith('fin')
  const finished: HandLog | null = over ? active.log().at(-1) ?? null : null
  const final = over ? finale(view) : null, proud = final?.winner === 0 && final.force >= 0.6
  const story = useStory(view.rules, finished)
  const repeat = (from: Story) => {
    const at = from.retryAt!
    setTray(null)
    setPractice({ story: from, table: new LocalTable({ skills, styles: stylesOf(cast), seed: view.handNumber + at + Math.floor(performance.now()), pace: settings.pace, resume: from.steps[at].before, log: [{ ...from.log, events: from.log.events.slice(0, at - 1) }] }) })
  }
  const { dossier, news } = useDossier(snap, story, cast, counts && !practice, anyone)
  const lines = <StoryLines story={story} cast={cast} news={practice ? [] : news} />
  const ids = useMemo(() => cast.map((c) => ({ id: c.id, tell: styleOf(c).tell, humor: styleOf(c).family })), [cast])

  return (
    <div className={`table ${scene === 'no' ? '' : `en3d ${scene}`} ${opening ? 'abriendo' : ''}`} style={{ '--felt': felt.color, '--felt-2': felt.dark } as React.CSSProperties}>
      {scene !== 'no' && <SinEscena onFail={() => setScene('no')}><Suspense fallback={null}><Escena snap={snap} cast={ids} propio={propio} presenta={opening} place={place} felt={felt} back={back} sierra={sierra} gifts={gifts} celebration={celebration} paused={paused} onHit={(power, seat) => onHit.current(power, seat === 0)} onReady={() => setScene('lista')} onFail={() => setScene('no')} /></Suspense></SinEscena>}
      {scene === 'cargando' && <p className="preparando" role="status">{t.places[place]}</p>}
      <header className="score">
        <button className="icon-btn" onClick={() => setPaused(true)} aria-label={t.table.pause}><Icon name="reglas" /></button>
        <Score label={t.common.us} points={view.scores[0]} chicas={view.chicas[0]} needed={view.rules.chicasToWin} />
        <div className="middle"><div className="stake"><small>{t.table.stake}</small><b>{view.stake}</b></div>{note && <small className="deals">{note}</small>}</div>
        <Score label={t.common.them} points={view.scores[1]} chicas={view.chicas[1]} needed={view.rules.chicasToWin} />
      </header>

      <main ref={feltRef} className={`felt ${snap.gaze !== null ? 'focused' : ''}`} onClick={() => { if (snap.waiting === 'ronda') active.send({ type: 'hurry' }) }}>
        {[1, 2, 3].map((seat) => <SeatView key={seat} seat={seat} who={cast[seat - 1]} snap={snap} names={names} bets={bets} cry={cry?.id} read={knows(dossier, cast[seat - 1].id, 'significado')} labels={allowed(settings.senaLabels, skills[seat - 1] === 'aprendiz')} onLook={() => active.send({ type: 'look', at: snap.gaze === seat ? null : seat })} />)}
        <RoundDots snap={snap} />
        {cry && 'bet' in cry && <p key={cry.id} className="cry"><small>{cry.seat === 0 ? t.table.youCall : names[cry.seat]}</small>{bets[cry.bet].call}</p>}
        <Trick snap={snap} names={names} />
        {snap.bubbles.map((b) => b.seat === 0 && !('bet' in b) && <p key={b.id} className={`bubble own ${'express' in b && EXPRESSIONS[b.express].kind !== 'frase' ? 'deed' : ''}`}>{'about' in b ? tellOf(t, b.about, names) : 'express' in b ? expressionOf(t, b, names) : t.speech[b.speech]}</p>)}
        {!over && snap.treats.map((x) => x.to === 0 && <TreatArt key={x.id} item={x.item} />)}
        {proud && <p className="bubble own">{boastOf(t, worn('phrase', settings.phrase, progress)!)}</p>}
      </main>

      <section className="mine">
        {!over && practice && <p className="brief">{t.moment.practice}</p>}
        {!over && !practice && brief && <div className="brief">{brief}</div>}
        {!over && <div className="status-row"><Status snap={snap} names={names} bets={bets} />{snap.waiting && <button className="chip" onClick={() => active.send({ type: 'hurry' })}>{snap.waiting === 'senas' ? t.table.ready : t.table.speedUp}<Icon name="adelante" /></button>}</div>}
        {!over ? <Controls snap={snap} bets={bets} table={active} tray={tray} setTray={setTray} partner={cast[1]} names={names} easy={skills[1] === 'aprendiz'} onTip={allowed(settings.tips, topRival(skills) === 'aprendiz') ? askTip : undefined} tip={tip?.at === moment ? tip.text : null} shows={(id) => !controls || controls.includes(id)} />
          : practice ? (
            <div className={`hand-end ${view.result!.winner === 0 ? 'us' : 'them'}`} role="status">
              <h2>{view.result!.winner === 0 ? t.table.pointsUs(view.result!.points) : view.result!.winner === 1 ? t.table.pointsThem(view.result!.points) : t.table.noHand}</h2>
              {lines}
              <div className="controls"><button className="act gold" onClick={() => setPractice(null)}>{t.moment.back}</button><button className="act" onClick={() => repeat(practice.story)}>{t.moment.again}</button></div>
            </div>
          ) : end({ snap, story, lines, retry: story?.retryAt ? () => repeat(story) : null })}
        <HandCards cards={view.cards} enabled={view.legal.play && snap.canAct} onPlay={(card) => { setTray(null); active.send({ type: 'play', card }) }} />
      </section>

      {paused && <Sheet title={t.table.paused} onClose={() => setPaused(false)}>
        <div className="row"><button className="btn primary" onClick={() => setPaused(false)}>{t.table.resume}</button><a className="btn" href={href()}>{t.table.exit}</a></div>
        <ul className="who">{[1, 0, 2].map((i) => <li key={i}><strong>{i === 1 ? t.table.yourPartner(cast[i].name) : cast[i].name}</strong><span>{t.skills[skills[i]].name}. {knows(dossier, cast[i].id, 'estilo') ? `${t.families[styleOf(cast[i]).family]}. ${t.styles[cast[i].id]}` : t.logros.unknownStyle}{knows(dossier, cast[i].id, 'gesto') && ` ${t.tells[styleOf(cast[i]).tell]}${knows(dossier, cast[i].id, 'significado') ? `: ${t.logros.means[styleOf(cast[i]).shows].toLowerCase()}` : ''}.`}{knows(dossier, cast[i].id, 'frase') && ` ${sayingOf(t, cast[i].id)}`}</span></li>)}</ul>
        <Reference embedded />
      </Sheet>}
    </div>
  )
}

function Score({ label, points, chicas, needed }: { label: string; points: number; chicas: number; needed: number }) {
  const { t } = useI18n()
  return (
    <div className="team">
      <small>{label}{needed > 1 && <span className="dots" aria-label={t.common.chicas(chicas)}>{Array.from({ length: needed }, (_, i) => <i key={i} className={i < chicas ? 'on' : ''} />)}</span>}</small>
      <div><b>{points}</b><Coins points={points} /></div>
    </div>
  )
}
