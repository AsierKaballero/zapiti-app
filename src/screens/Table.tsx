import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { advise, SKILLS, topRival, type Phrase } from '../ai'
import { go, href } from '../app/router'
import { CANTOS, type Cantos } from '../content/cantos'
import { castFor, type CharacterSpec } from '../content/characters'
import { cardName, isHonest, MAX_BET, senaById, SENAS, strength, teamOf, type Seat } from '../engine'
import { tierName } from '../content/leagues'
import { compareTiers, tierOf, type Tier } from '../ranking/leagues'
import { matchWeight, recordMatch } from '../ranking/ranking'
import { storage, type Schema } from '../storage/storage'
import { useStored } from '../storage/useStored'
import { LocalTable, PHRASES, type TableSnapshot } from '../table'
import { Icon, Sheet } from '../ui/bits'
import { Coins } from '../ui/Coins'
import { CardBack, PlayingCard } from '../ui/PlayingCard'
import { LeagueBadge } from '../ui/LeagueBadge'
import { Portrait, type Glance } from '../ui/Portrait'
import { Reference } from './Reference'

export function Table() {
  const [saved] = useState(() => storage.get('game'))
  useEffect(() => { if (!saved) go() }, [saved])
  return saved ? <Game saved={saved} /> : null
}

type SavedGame = NonNullable<Schema['game']>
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
  const { bets } = CANTOS[settings.cantos]
  const [paused, setPaused] = useState(false)
  const [tray, setTray] = useState<Tray>(null)
  const [tip, setTip] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [table] = useState(() => new LocalTable({ skills: saved.skills, seed: saved.seed, pace: settings.pace, calls: bets.map((b) => b.call), resume: saved.state }))
  const snap = useSyncExternalStore(table.subscribe, table.getSnapshot)
  const cast = useMemo(() => castFor(saved.seed), [saved.seed])
  const { view } = snap

  useEffect(() => {
    if (paused) return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      // En segundo plano el reloj se frena: la partida espera.
      table.tick(Math.min(250, now - last))
      last = now
    }, 60)
    return () => clearInterval(timer)
  }, [table, paused])

  // Guarda tras cada jugada y anota el resultado una sola vez.
  const recorded = useRef(false)
  const progress = `${view.handNumber}|${view.phase}|${view.turn}|${view.bet}|${view.cardCounts.join()}`
  useEffect(() => {
    if (recorded.current) return
    if (view.phase !== 'fin-partida') { storage.set('game', { ...saved, state: table.save() }); return }
    recorded.current = true
    const before = storage.get('ranking')
    const next = recordMatch(before, { at: new Date().toISOString(), skills: saved.skills, weight: matchWeight(view.rules), won: view.chicas[0] > view.chicas[1], chicas: view.chicas })
    storage.set('ranking', next)
    storage.set('game', null)
    const tier = tierOf(next)
    setOutcome({ delta: next.matches[0].delta, tier, move: compareTiers(tier, tierOf(before)), streak: next.streak, lostStreak: next.streak ? 0 : before.streak })
  }, [progress, saved, table, view.phase, view.chicas, view.rules])

  useEffect(() => { setTip(null) }, [progress])

  const names = [settings.name, ...cast.map((c) => c.name)]
  const allowed = (when: typeof settings.tips, easy: boolean) => when === 'siempre' || (when === 'aprendiz' && easy)
  const cry = snap.bubbles.find((b) => bets.some((x) => x.call === b.text))
  const over = view.phase.startsWith('fin')

  return (
    <div className="table">
      <header className="score">
        <button className="icon-btn" onClick={() => setPaused(true)} aria-label="Pausa y reglas"><Icon name="reglas" /></button>
        <Score label="Nosotros" points={view.scores[0]} chicas={view.chicas[0]} needed={view.rules.chicasToWin} />
        <div className="middle"><div className="stake"><small>Vale</small><b>{view.stake}</b></div>{view.rules.handLimit && <small className="deals">{view.handNumber > view.rules.handLimit ? 'Desempate' : `Reparto ${view.handNumber} de ${view.rules.handLimit}`}</small>}</div>
        <Score label="Ellos" points={view.scores[1]} chicas={view.chicas[1]} needed={view.rules.chicasToWin} />
      </header>

      <main className={`felt ${snap.gaze !== null ? 'focused' : ''}`}>
        {[1, 2, 3].map((seat) => <SeatView key={seat} seat={seat} who={cast[seat - 1]} snap={snap} names={names} cry={cry?.id} labels={allowed(settings.senaLabels, saved.skills[seat - 1] === 'aprendiz')} onLook={() => table.send({ type: 'look', at: snap.gaze === seat ? null : seat })} />)}
        <RoundDots snap={snap} />
        {cry && <p key={cry.id} className="cry"><small>{cry.seat === 0 ? 'Cantas' : names[cry.seat]}</small>{cry.text}</p>}
        <Trick snap={snap} names={names} />
        {snap.bubbles.filter((b) => b.seat === 0 && b !== cry).map((b) => <p key={b.id} className="bubble own">{b.text}</p>)}
      </main>

      <section className="mine">
        {!over && <Status snap={snap} names={names} bets={bets} />}
        {over ? <HandEnd snap={snap} outcome={outcome} onNext={() => { setTray(null); table.send({ type: 'deal' }) }} />
          : <Controls snap={snap} bets={bets} table={table} tray={tray} setTray={setTray} partner={cast[1]} onTip={allowed(settings.tips, topRival(saved.skills) === 'aprendiz') ? () => setTip(advise(view)) : undefined} tip={tip} />}
        <div className="hand" aria-label="Tus cartas">
          {[...view.cards].sort((a, b) => strength(b) - strength(a)).map((c) => (
            <button key={c} disabled={!view.legal.play || !snap.canAct} onClick={() => { setTray(null); table.send({ type: 'play', card: c }) }} aria-label={`Jugar ${cardName(c)}`}><PlayingCard card={c} /></button>
          ))}
        </div>
      </section>

      {paused && <Sheet title="La mesa espera" onClose={() => setPaused(false)}>
        <div className="row"><button className="btn primary" onClick={() => setPaused(false)}>Seguir jugando</button><a className="btn" href={href()}>Salir y guardar</a></div>
        <p>{[1, 0, 2].map((i) => `${cast[i].name}${i === 1 ? ', tu pareja' : ''}: ${SKILLS[saved.skills[i]].name}`).join('. ')}.</p>
        <Reference embedded />
      </Sheet>}
    </div>
  )
}

function Score({ label, points, chicas, needed }: { label: string; points: number; chicas: number; needed: number }) {
  return (
    <div className="team">
      <small>{label}{needed > 1 && <span className="dots" aria-label={`${chicas} chicas`}>{Array.from({ length: needed }, (_, i) => <i key={i} className={i < chicas ? 'on' : ''} />)}</span>}</small>
      <div><b>{points}</b><Coins points={points} /></div>
    </div>
  )
}

function SeatView({ seat, who, snap, names, cry, labels, onLook }: { seat: Seat; who: CharacterSpec; snap: TableSnapshot; names: string[]; cry?: number; labels: boolean; onLook: () => void }) {
  const { view, watched } = snap
  const looking = watched?.seat === seat ? watched : null
  const bubble = snap.bubbles.find((b) => b.seat === seat)
  const muted = bubble && cry === bubble.id
  const sena = looking?.sena ? senaById(looking.sena) : null
  const lookText = !looking ? '' : looking.lookingAt === null ? 'Mira la mesa' : looking.lookingAt === 0 ? 'Te mira' : `Mira a ${names[looking.lookingAt]}`
  return (
    <div className={`seat ${PLACES[seat]} ${looking ? 'watched' : ''} ${view.turn === seat && view.phase === 'jugar' ? 'turn' : ''}`}>
      <button className="face" onClick={onLook} aria-pressed={!!looking} aria-label={looking ? `Dejar de mirar a ${who.name}` : `Fijarse en ${who.name}`}>
        <Portrait who={who} gesture={sena?.gestureId ?? null} glance={looking && looking.lookingAt !== null ? GLANCES[seat][looking.lookingAt] : 'abajo'} />
      </button>
      <p className="name">{who.name}{view.mano === seat && <span className="tag">mano</span>}</p>
      <div className="backs" aria-label={`${view.cardCounts[seat]} cartas`}>{Array.from({ length: view.cardCounts[seat] }, (_, i) => <CardBack key={i} />)}</div>
      {looking && <p className="caption" role="status">{sena ? (labels ? <strong>{sena.card}</strong> : <strong>¡Seña!</strong>) : lookText}</p>}
      {bubble && !muted && <p key={bubble.id} className="bubble">{bubble.text}</p>}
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
  const results = snap.view.rounds.filter((r) => r.winner !== null)
  return (
    <ol className="round-dots" aria-label="Rondas">{[0, 1, 2].map((i) => { const w = results[i]?.winner; return <li key={i} className={w === undefined ? '' : w === 'tie' ? 'tie' : w === 0 ? 'us' : 'them'} aria-label={w === undefined ? 'Por jugar' : w === 'tie' ? 'Empate' : w === 0 ? 'Nuestra' : 'Suya'} /> })}</ol>
  )
}

function Status({ snap, names, bets }: { snap: TableSnapshot; names: string[]; bets: Cantos['bets'] }) {
  const { view, shownRound, canAct } = snap
  let text: string
  if (snap.mySena) text = `Haces la seña: ${senaById(snap.mySena).gesture.toLowerCase()}`
  else if (view.legal.alVer) text = 'Estáis al ver. ¿Jugáis?'
  else if (view.legal.answer) text = snap.delegated ? `${names[2]} decide` : `${names[view.pending!.by]} canta ${bets[view.pending!.level].name.toLowerCase()}`
  else if (view.phase === 'responder') text = 'Se lo están pensando'
  else if (shownRound.winner !== null) text = shownRound.winner === 'tie' ? 'Ronda empatada' : shownRound.winner === 0 ? 'Ronda para nosotros' : 'Ronda para ellos'
  else if (snap.senaTime && !(view.legal.play && canAct)) text = 'Momento de señas. ¿A quién miras?'
  else if (view.legal.play) text = snap.senaTime ? 'Abres tú, sin prisa' : 'Te toca'
  else text = `Juega ${names[view.turn]}`
  return <p className="status" role="status">{text}</p>
}

function Controls({ snap, bets, table, tray, setTray, partner, onTip, tip }: { snap: TableSnapshot; bets: Cantos['bets']; table: LocalTable; tray: Tray; setTray: (t: Tray) => void; partner: CharacterSpec; onTip?: () => void; tip: string | null }) {
  const { view } = snap
  const { legal } = view
  if (legal.alVer)
    return <div className="controls"><button className="act gold" onClick={() => table.send({ type: 'al-ver', play: true })}>Jugar</button><button className="act" onClick={() => table.send({ type: 'al-ver', play: false })}>Irse a casa (−{view.rules.alVerFold})</button></div>

  const answering = legal.answer && !snap.delegated
  return (
    <>
      {tip && <p className="tip">{tip}</p>}
      {tray === 'senas' && <div className="tray senas">{SENAS.map((s) => <button key={s.id} className={isHonest(s.id, view.cards) ? 'mine-too' : ''} onClick={() => { table.send({ type: 'sena', sena: s.id }); setTray(null) }}><strong>{s.card}</strong><small>{s.gesture}</small></button>)}</div>}
      {tray === 'hablar' && <div className="tray"><button onClick={() => { table.send({ type: 'ask-sena' }); setTray(null) }}><strong>Pedir seña</strong><small>Miras a {partner.name}</small></button>{(Object.keys(PHRASES) as Phrase[]).map((p) => <button key={p} onClick={() => { table.send({ type: 'say', phrase: p }); setTray(null) }}><strong>{PHRASES[p]}</strong><small>{{ 'ven-a-mi': 'Juega bajo, la gano yo', 'voy-a-ti': 'Te dejo la ronda', mata: 'Tira tu mejor carta' }[p]}</small></button>)}</div>}
      <div className="controls">
        {answering ? (
          <>
            <button className="act gold" onClick={() => table.send({ type: 'answer', answer: 'quiero' })}>Quiero</button>
            <button className="act" onClick={() => table.send({ type: 'answer', answer: 'no-quiero' })}>No quiero</button>
            {legal.raise && <button className="act red" onClick={() => table.send({ type: 'answer', answer: 'subir' })}>{bets[view.pending!.level + 1].name}</button>}
            <button className="act" onClick={() => table.send({ type: 'delegate' })}>¿Quieres?</button>
          </>
        ) : (
          <>
            <button className="act red" disabled={!legal.bet || !snap.canAct} onClick={() => table.send({ type: 'bet' })}>{bets[Math.min(view.bet + 1, MAX_BET)].name}</button>
            <button className="act" aria-expanded={tray === 'senas'} onClick={() => setTray(tray === 'senas' ? null : 'senas')}><Icon name="ojo" />Seña</button>
            <button className="act" aria-expanded={tray === 'hablar'} onClick={() => setTray(tray === 'hablar' ? null : 'hablar')}><Icon name="voz" />Hablar</button>
          </>
        )}
        {onTip && <button className="act square" aria-label="Pedir consejo" disabled={!(answering || (legal.play && snap.canAct))} onClick={onTip}><Icon name="idea" /></button>}
      </div>
    </>
  )
}

const REASONS = { rondas: 'Con las cartas', 'no-quiero': 'No quisieron', 'a-casa': 'Se fueron a casa', empate: 'Tres empates: no suma nadie' } as const

function HandEnd({ snap, outcome, onNext }: { snap: TableSnapshot; outcome: Outcome | null; onNext: () => void }) {
  const { view } = snap
  const { winner, points, reason } = view.result!
  const us = winner === teamOf(view.seat)
  const reasonText = reason === 'no-quiero' && !us ? 'No quisisteis' : reason === 'a-casa' && !us ? 'Os fuisteis a casa' : REASONS[reason]
  if (view.phase === 'fin-partida') {
    // En la rápida, la última mano puede ganarla quien pierde la partida.
    const won = view.chicas[teamOf(view.seat)] > view.chicas[1 - teamOf(view.seat)]
    return (
      <div className={`hand-end ${won ? 'us' : 'them'}`} role="status">
        <h2>{won ? '¡Partida ganada!' : 'Partida perdida'}</h2>
        <p>{view.rules.handLimit && `${view.scores[0]} a ${view.scores[1]}. `}{outcome && `${outcome.delta > 0 ? '+' : ''}${outcome.delta} puntos`}</p>
        {outcome && <p className={`league-move ${outcome.move > 0 ? 'rise' : ''}`}><LeagueBadge tier={outcome.tier} /><strong>{outcome.move > 0 ? '¡Subes a ' : outcome.move < 0 ? 'Bajas a ' : 'Sigues en '}{tierName(outcome.tier)}{outcome.move > 0 && '!'}</strong></p>}
        {outcome && (outcome.streak > 1 || outcome.lostStreak > 1) && <p className={`streak-line ${outcome.streak ? 'on' : ''}`}><Icon name="racha" />{outcome.streak ? `${outcome.streak} victorias seguidas` : `Se corta tu racha de ${outcome.lostStreak}. ¡A por otra!`}</p>}
        <div className="controls"><a className="act gold" href={href()}>Volver al inicio</a><a className="act" href={href('ranking')}>Ver ranking</a></div>
      </div>
    )
  }
  return (
    <div className={`hand-end ${us ? 'us' : 'them'}`} role="status">
      <h2>{winner === null ? 'Mano nula' : view.phase === 'fin-chica' ? (us ? '¡Chica para nosotros!' : 'Chica para ellos') : `${points} para ${us ? 'nosotros' : 'ellos'}`}</h2>
      <p>{reasonText}</p>
      <button className="act gold" onClick={onNext} autoFocus>Repartir</button>
    </div>
  )
}
