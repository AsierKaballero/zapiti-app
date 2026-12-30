import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { advise, topRival, type Phrase } from '../ai'
import { go, href } from '../app/router'
import { betTexts, type BetText } from '../content/cantos'
import { castFor, type CharacterSpec } from '../content/characters'
import { resolvePlace } from '../content/places'
import { isHonest, MAX_BET, senaById, SENAS, strength, teamOf, type Seat } from '../engine'
import { archiveGame, gameId } from '../history/archive'
import { cardName, cardWithArticle, tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { compareTiers, tierOf, type Tier } from '../ranking/leagues'
import { matchWeight, recordMatch } from '../ranking/ranking'
import { storage, type Schema } from '../storage/storage'
import { useStored } from '../storage/useStored'
import { LocalTable, type TableSnapshot } from '../table'
import { Icon, Sheet } from '../ui/bits'
import { Coins } from '../ui/Coins'
import { CardBack, PlayingCard } from '../ui/PlayingCard'
import { LeagueBadge } from '../ui/LeagueBadge'
import { Portrait, type Glance } from '../ui/Portrait'
import { Reference } from './Reference'

const Escena = lazy(() => import('../escena/Escena'))
/** Si la mesa en 3D no se puede descargar o falla, se juega en la plana. */
class SinEscena extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export function Table() {
  const [saved] = useState(() => storage.get('game'))
  useEffect(() => { if (!saved) go() }, [saved])
  return saved ? <Game saved={saved} /> : null
}

type SavedGame = NonNullable<Schema['game']>
const PHRASES: readonly Phrase[] = ['ven-a-mi', 'voy-a-ti', 'mata']
/** Lo que cambia en el ranking al acabar. `move`: sube (> 0), baja (< 0) o sigue en su liga. */
type Outcome = { delta: number; tier: Tier; move: number; streak: number; lostStreak: number }
type Tray = 'senas' | 'hablar' | null

/** Orden en pantalla: abajo tú, a la derecha el siguiente, enfrente tu compañero. */
const PLACES = ['abajo', 'derecha', 'arriba', 'izquierda'] as const

const GLANCES: Record<Seat, Partial<Record<Seat, Glance>>> = {
  1: { 0: 'frente', 2: 'arriba', 3: 'izquierda' },
  2: { 0: 'frente', 1: 'derecha', 3: 'izquierda' },
  3: { 0: 'frente', 1: 'derecha', 2: 'arriba' },
}

function Game({ saved }: { saved: SavedGame }) {
  const [settings] = useStored('settings')
  const { t } = useI18n()
  const bets = betTexts(settings.cantos, t)
  const [paused, setPaused] = useState(false)
  const [tray, setTray] = useState<Tray>(null)
  const [tip, setTip] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [reviewId, setReviewId] = useState<string | null>(null)
  const [table] = useState(() => new LocalTable({ skills: saved.skills, seed: saved.seed, pace: settings.pace, resume: saved.state, log: saved.log }))
  const snap = useSyncExternalStore(table.subscribe, table.getSnapshot)
  const cast = useMemo(() => castFor(saved.seed), [saved.seed])
  const { view } = snap
  const [scene, setScene] = useState<'cargando' | 'lista' | 'no'>(settings.table3d ? 'cargando' : 'no')
  // Se fija al sentarse: subir de liga al ganar no cambia de sitio en mitad de la mesa.
  const [place] = useState(() => resolvePlace(saved.place, tierOf(storage.get('ranking')).league))

  useEffect(() => {
    if (paused || scene === 'cargando') return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      // En segundo plano el reloj se frena: la partida espera.
      table.tick(Math.min(250, now - last))
      last = now
    }, 60)
    return () => clearInterval(timer)
  }, [table, paused, scene])

  // Guarda tras cada jugada y anota el resultado una sola vez.
  const recorded = useRef(false)
  const progress = `${view.handNumber}|${view.phase}|${view.turn}|${view.bet}|${view.cardCounts.join()}`
  useEffect(() => {
    if (recorded.current) return
    if (view.phase !== 'fin-partida') { storage.set('game', { ...saved, state: table.save(), log: table.log() }); return }
    recorded.current = true
    const before = storage.get('ranking')
    const result = { at: new Date().toISOString(), skills: saved.skills, won: view.chicas[0] > view.chicas[1], chicas: view.chicas }
    const next = recordMatch(before, { ...result, weight: matchWeight(view.rules) })
    storage.set('games', archiveGame(storage.get('games'), { ...result, seed: saved.seed, rules: view.rules, scores: view.scores, hands: table.log() }))
    if (table.log().length) setReviewId(gameId(result))
    storage.set('ranking', next)
    storage.set('game', null)
    const tier = tierOf(next)
    setOutcome({ delta: next.matches[0].delta, tier, move: compareTiers(tier, tierOf(before)), streak: next.streak, lostStreak: next.streak ? 0 : before.streak })
  }, [progress, saved, table, view.phase, view.chicas, view.scores, view.rules])

  useEffect(() => { setTip(null) }, [progress])

  const names = [settings.name || t.common.you, ...cast.map((c) => c.name)]
  const allowed = (when: typeof settings.tips, easy: boolean) => when === 'siempre' || (when === 'aprendiz' && easy)
  const cry = snap.bubbles.find((b) => 'bet' in b)
  const askTip = () => {
    const advice = advise(view)
    if (!advice) return
    const what = 'card' in advice ? t.advice.play(cardWithArticle(t, advice.card)) : t.advice[advice.answer]
    setTip(`${what} ${t.advice.chance(Math.round(advice.chance * 10))}`)
  }
  const over = view.phase.startsWith('fin')

  return (
    <div className={`table ${scene === 'no' ? '' : `en3d ${scene}`}`}>
      {scene !== 'no' && <SinEscena onFail={() => setScene('no')}><Suspense fallback={null}><Escena snap={snap} cast={cast} place={place} paused={paused} onReady={() => setScene('lista')} onFail={() => setScene('no')} /></Suspense></SinEscena>}
      {scene === 'cargando' && <p className="preparando" role="status">{t.places[place.id]}</p>}
      <header className="score">
        <button className="icon-btn" onClick={() => setPaused(true)} aria-label={t.table.pause}><Icon name="reglas" /></button>
        <Score label={t.common.us} points={view.scores[0]} chicas={view.chicas[0]} needed={view.rules.chicasToWin} />
        <div className="middle"><div className="stake"><small>{t.table.stake}</small><b>{view.stake}</b></div>{view.rules.handLimit && <small className="deals">{view.handNumber > view.rules.handLimit ? t.table.tieBreak : t.table.dealOf(view.handNumber, view.rules.handLimit)}</small>}</div>
        <Score label={t.common.them} points={view.scores[1]} chicas={view.chicas[1]} needed={view.rules.chicasToWin} />
      </header>

      <main className={`felt ${snap.gaze !== null ? 'focused' : ''}`}>
        {[1, 2, 3].map((seat) => <SeatView key={seat} seat={seat} who={cast[seat - 1]} snap={snap} names={names} bets={bets} cry={cry?.id} labels={allowed(settings.senaLabels, saved.skills[seat - 1] === 'aprendiz')} onLook={() => table.send({ type: 'look', at: snap.gaze === seat ? null : seat })} />)}
        <RoundDots snap={snap} />
        {cry && <p key={cry.id} className="cry"><small>{cry.seat === 0 ? t.table.youCall : names[cry.seat]}</small>{bets[cry.bet].call}</p>}
        <Trick snap={snap} names={names} />
        {snap.bubbles.map((b) => b.seat === 0 && 'speech' in b && <p key={b.id} className="bubble own">{t.speech[b.speech]}</p>)}
      </main>

      <section className="mine">
        {!over && <Status snap={snap} names={names} bets={bets} />}
        {over ? <HandEnd snap={snap} outcome={outcome} reviewId={reviewId} onNext={() => { setTray(null); table.send({ type: 'deal' }) }} />
          : <Controls snap={snap} bets={bets} table={table} tray={tray} setTray={setTray} partner={cast[1]} onTip={allowed(settings.tips, topRival(saved.skills) === 'aprendiz') ? askTip : undefined} tip={tip} />}
        <div className="hand" aria-label={t.table.hand}>
          {[...view.cards].sort((a, b) => strength(b) - strength(a)).map((c) => (
            <button key={c} data-card={c} disabled={!view.legal.play || !snap.canAct} onClick={() => { setTray(null); table.send({ type: 'play', card: c }) }} aria-label={t.table.play(cardName(t, c))}><PlayingCard card={c} /></button>
          ))}
        </div>
      </section>

      {paused && <Sheet title={t.table.paused} onClose={() => setPaused(false)}>
        <div className="row"><button className="btn primary" onClick={() => setPaused(false)}>{t.table.resume}</button><a className="btn" href={href()}>{t.table.exit}</a></div>
        <p>{[1, 0, 2].map((i) => `${i === 1 ? t.table.yourPartner(cast[i].name) : cast[i].name}: ${t.skills[saved.skills[i]].name}`).join('. ')}.</p>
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

function SeatView({ seat, who, snap, names, bets, cry, labels, onLook }: { seat: Seat; who: CharacterSpec; snap: TableSnapshot; names: string[]; bets: readonly BetText[]; cry?: number; labels: boolean; onLook: () => void }) {
  const { t } = useI18n()
  const { view, watched } = snap
  const looking = watched?.seat === seat ? watched : null
  const bubble = snap.bubbles.find((b) => b.seat === seat)
  const line = bubble && (cry === bubble.id ? null : 'bet' in bubble ? bets[bubble.bet].call : t.speech[bubble.speech])
  const sena = looking?.sena ? senaById(looking.sena) : null
  const lookText = !looking ? '' : looking.lookingAt === null ? t.table.looksTable : looking.lookingAt === 0 ? t.table.looksYou : t.table.looksAt(names[looking.lookingAt])
  return (
    <div data-seat={seat} className={`seat ${PLACES[seat]} ${looking ? 'watched' : ''} ${view.turn === seat && view.phase === 'jugar' ? 'turn' : ''}`}>
      <button className="face" onClick={onLook} aria-pressed={!!looking} aria-label={looking ? t.table.stopLooking(who.name) : t.table.look(who.name)}>
        <Portrait who={who} gesture={sena?.gestureId ?? null} glance={looking && looking.lookingAt !== null ? GLANCES[seat][looking.lookingAt] : 'abajo'} />
      </button>
      <p className="name">{who.name}{view.mano === seat && <span className="tag">{t.table.mano}</span>}</p>
      <div className="backs" aria-label={t.table.cards(view.cardCounts[seat])}>{Array.from({ length: view.cardCounts[seat] }, (_, i) => <CardBack key={i} />)}</div>
      {looking && <p className="caption" role="status">{sena ? (labels ? <strong>{t.senas[sena.id]}</strong> : <strong>{t.table.sena}</strong>) : lookText}</p>}
      {bubble && line && <p key={bubble.id} className="bubble">{line}</p>}
    </div>
  )
}

function Trick({ snap, names }: { snap: TableSnapshot; names: string[] }) {
  const { shownRound } = snap
  const top = Math.max(0, ...shownRound.plays.map((p) => strength(p.card)))
  return (
    <div className="trick">
      {shownRound.plays.map((p) => <div key={p.card} className={`played ${PLACES[p.seat]} ${strength(p.card) === top ? 'top' : ''}`} title={names[p.seat]}><PlayingCard card={p.card} /></div>)}
    </div>
  )
}

function RoundDots({ snap }: { snap: TableSnapshot }) {
  const { t } = useI18n()
  const results = snap.view.rounds.filter((r) => r.winner !== null)
  return (
    <ol className="round-dots" aria-label={t.table.rounds}>{[0, 1, 2].map((i) => { const w = results[i]?.winner; return <li key={i} className={w === undefined ? '' : w === 'tie' ? 'tie' : w === 0 ? 'us' : 'them'} aria-label={w === undefined ? t.table.toPlay : w === 'tie' ? t.common.tie : w === 0 ? t.table.ours : t.table.theirs} /> })}</ol>
  )
}

function Status({ snap, names, bets }: { snap: TableSnapshot; names: string[]; bets: readonly BetText[] }) {
  const { t } = useI18n()
  const { view, shownRound, canAct } = snap
  let text: string
  if (snap.mySena) text = t.table.signing(t.gestures[senaById(snap.mySena).gestureId])
  else if (view.legal.alVer) text = t.table.alVer
  else if (view.legal.answer) text = snap.delegated ? t.table.decides(names[2]) : t.table.calls(names[view.pending!.by], bets[view.pending!.level].name)
  else if (view.phase === 'responder') text = t.table.thinking
  else if (shownRound.winner !== null) text = shownRound.winner === 'tie' ? t.table.roundTied : shownRound.winner === 0 ? t.table.roundUs : t.table.roundThem
  else if (snap.senaTime && !(view.legal.play && canAct)) text = t.table.senaTime
  else if (view.legal.play) text = snap.senaTime ? t.table.youOpen : t.table.yourTurn
  else text = t.table.turnOf(names[view.turn])
  return <p className="status" role="status">{text}</p>
}

function Controls({ snap, bets, table, tray, setTray, partner, onTip, tip }: { snap: TableSnapshot; bets: readonly BetText[]; table: LocalTable; tray: Tray; setTray: (t: Tray) => void; partner: CharacterSpec; onTip?: () => void; tip: string | null }) {
  const { t } = useI18n()
  const { view } = snap
  const { legal } = view
  if (legal.alVer)
    return <div className="controls"><button className="act gold" onClick={() => table.send({ type: 'al-ver', play: true })}>{t.table.alVerPlay}</button><button className="act" onClick={() => table.send({ type: 'al-ver', play: false })}>{t.table.alVerFold(view.rules.alVerFold)}</button></div>

  const answering = legal.answer && !snap.delegated
  return (
    <>
      {tip && <p className="tip">{tip}</p>}
      {tray === 'senas' && <div className="tray senas">{SENAS.map((s) => <button key={s.id} className={isHonest(s.id, view.cards) ? 'mine-too' : ''} onClick={() => { table.send({ type: 'sena', sena: s.id }); setTray(null) }}><strong>{t.senas[s.id]}</strong><small>{t.gestures[s.gestureId]}</small></button>)}</div>}
      {tray === 'hablar' && <div className="tray"><button onClick={() => { table.send({ type: 'ask-sena' }); setTray(null) }}><strong>{t.table.askSena}</strong><small>{t.table.askSenaHint(partner.name)}</small></button>{PHRASES.map((p) => <button key={p} onClick={() => { table.send({ type: 'say', phrase: p }); setTray(null) }}><strong>{t.speech[p]}</strong><small>{{ 'ven-a-mi': t.table.venHint, 'voy-a-ti': t.table.voyHint, mata: t.table.mataHint }[p]}</small></button>)}</div>}
      <div className="controls">
        {answering ? (
          <>
            <button className="act gold" onClick={() => table.send({ type: 'answer', answer: 'quiero' })}>{t.table.quiero}</button>
            <button className="act" onClick={() => table.send({ type: 'answer', answer: 'no-quiero' })}>{t.table.noQuiero}</button>
            {legal.raise && <button className="act red" onClick={() => table.send({ type: 'answer', answer: 'subir' })}>{bets[view.pending!.level + 1].name}</button>}
            <button className="act" onClick={() => table.send({ type: 'delegate' })}>{t.table.quieres}</button>
          </>
        ) : (
          <>
            <button className="act red" disabled={!legal.bet || !snap.canAct} onClick={() => table.send({ type: 'bet' })}>{bets[Math.min(view.bet + 1, MAX_BET)].name}</button>
            <button className="act" aria-expanded={tray === 'senas'} onClick={() => setTray(tray === 'senas' ? null : 'senas')}><Icon name="ojo" />{t.table.senaButton}</button>
            <button className="act" aria-expanded={tray === 'hablar'} onClick={() => setTray(tray === 'hablar' ? null : 'hablar')}><Icon name="voz" />{t.table.talk}</button>
          </>
        )}
        {onTip && <button className="act square" aria-label={t.table.tip} disabled={!(answering || (legal.play && snap.canAct))} onClick={onTip}><Icon name="idea" /></button>}
      </div>
    </>
  )
}

function HandEnd({ snap, outcome, reviewId, onNext }: { snap: TableSnapshot; outcome: Outcome | null; reviewId: string | null; onNext: () => void }) {
  const { t } = useI18n()
  const { view } = snap
  const { winner, points, reason } = view.result!
  const us = winner === teamOf(view.seat)
  const reasonText = { rondas: t.table.byCards, 'no-quiero': us ? t.table.theyDeclined : t.table.weDeclined, 'a-casa': us ? t.table.theyFolded : t.table.weFolded, empate: t.table.threeTies }[reason]
  if (view.phase === 'fin-partida') {
    // En la rápida, la última mano puede ganarla quien pierde la partida.
    const won = view.chicas[teamOf(view.seat)] > view.chicas[1 - teamOf(view.seat)]
    return (
      <div className={`hand-end ${won ? 'us' : 'them'}`} role="status">
        <h2>{won ? t.table.matchWon : t.table.matchLost}</h2>
        <p>{view.rules.handLimit && `${view.scores[0]}–${view.scores[1]}. `}{outcome && t.table.delta(`${outcome.delta > 0 ? '+' : ''}${outcome.delta}`)}</p>
        {outcome && <p className={`league-move ${outcome.move > 0 ? 'rise' : ''}`}><LeagueBadge tier={outcome.tier} /><strong>{(outcome.move > 0 ? t.table.leagueUp : outcome.move < 0 ? t.table.leagueDown : t.table.leagueSame)(tierName(t, outcome.tier))}</strong></p>}
        {outcome && (outcome.streak > 1 || outcome.lostStreak > 1) && <p className={`streak-line ${outcome.streak ? 'on' : ''}`}><Icon name="racha" />{outcome.streak ? t.home.streak(outcome.streak) : t.table.streakLost(outcome.lostStreak)}</p>}
        <div className="controls"><a className="act gold" href={href()}>{t.table.home}</a>{reviewId && <a className="act" href={href('repaso', reviewId)}>{t.review.open}</a>}<a className="act" href={href('ranking')}>{t.table.seeRanking}</a></div>
      </div>
    )
  }
  return (
    <div className={`hand-end ${us ? 'us' : 'them'}`} role="status">
      <h2>{winner === null ? t.table.noHand : view.phase === 'fin-chica' ? (us ? t.table.chicaUs : t.table.chicaThem) : us ? t.table.pointsUs(points) : t.table.pointsThem(points)}</h2>
      <p>{reasonText}</p>
      <button className="act gold" onClick={onNext} autoFocus>{t.table.deal}</button>
    </div>
  )
}
