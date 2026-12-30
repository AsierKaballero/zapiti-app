import { useEffect, useMemo, useRef, useState } from 'react'
import type { Judgement } from '../ai'
import { go, href } from '../app/router'
import { CANTOS, type Cantos } from '../content/cantos'
import { castFor, type CharacterSpec } from '../content/characters'
import { REVIEW as T } from '../content/review'
import { cardName, cardWithArticle, isHonest, legalActions, senaById, stakeAt, strength, teamOf, type Seat, type SeatAction } from '../engine'
import { gameId, type ArchivedGame } from '../history/archive'
import { replayHand, type Step } from '../history/log'
import { isMistake, judgeHand, judgeStep } from '../history/review'
import { useStored } from '../storage/useStored'
import { PHRASES } from '../table'
import { Icon, Page } from '../ui/bits'
import { CardBack, PlayingCard } from '../ui/PlayingCard'
import { Portrait } from '../ui/Portrait'

const ME: Seat = 0
const PLACES = ['abajo', 'derecha', 'arriba', 'izquierda'] as const

export function Review({ id }: { id: string }) {
  const [games] = useStored('games')
  const game = games.find((g) => gameId(g) === id)
  const hands = useMemo(() => {
    try { return game?.hands.map((h) => replayHand(game.rules, h)) ?? null } catch { return null }
  }, [game])
  if (!game || !hands?.length) return <Page title={T.missing} back={href('historial')}><p>{T.missingBody}</p><a className="btn primary" href={href('historial')}>{T.toList}</a></Page>
  return <Player game={game} hands={hands} />
}

/** Valoraciones por mano. Se calculan de una en una para que la pantalla responda desde el principio. */
function useJudgements(hands: readonly Step[][], first: number) {
  const [done, setDone] = useState<Record<number, (Judgement | null)[]>>(() => ({ [first]: judgeHand(hands[first], ME) }))
  const next = hands[first] && !done[first] ? first : hands.findIndex((_, i) => !done[i])
  useEffect(() => {
    if (next < 0) return
    const timer = setTimeout(() => setDone((d) => ({ ...d, [next]: judgeHand(hands[next], ME) })), 20)
    return () => clearTimeout(timer)
  }, [hands, next])
  return done
}

function Player({ game, hands }: { game: ArchivedGame; hands: Step[][] }) {
  const [settings] = useStored('settings')
  const { bets } = CANTOS[settings.cantos]
  const cast = useMemo(() => castFor(game.seed), [game.seed])
  const [{ hand, at }, setPlace] = useState({ hand: 0, at: 0 })
  const [open, setOpen] = useState(false)
  /** Respuesta al reto del paso actual: lo elegido, o `ver` si se pide la solución. */
  const [attempt, setAttempt] = useState<SeatAction | 'ver' | null>(null)
  const judged = useJudgements(hands, hand)

  const steps = hands[hand]
  const step = steps[at]
  const verdict = judged[hand]?.[at] ?? null
  const mistake = isMistake(verdict)
  const tried = useMemo(() => (attempt && attempt !== 'ver' ? judgeStep(steps, at, ME, attempt) : null), [steps, at, attempt])
  const solved = attempt === 'ver' || (tried !== null && !isMistake(tried))
  const asking = mistake && !solved

  const move = (to: { hand: number; at: number }) => { setAttempt(null); setPlace(to) }
  const last = at === steps.length - 1
  const lastHand = hand === hands.length - 1
  const forward = () => (!last ? move({ hand, at: at + 1 }) : lastHand ? go('historial') : move({ hand: hand + 1, at: 0 }))
  const back = () => (at > 0 ? move({ hand, at: at - 1 }) : hand > 0 && move({ hand: hand - 1, at: hands[hand - 1].length - 1 }))
  const mistakes = hands.flatMap((_, h) => (judged[h] ?? []).flatMap((j, i) => (isMistake(j) ? [{ hand: h, at: i }] : [])))
  const nextMistake = mistakes.find((m) => m.hand > hand || (m.hand === hand && m.at > at))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight' && !(last && lastHand)) forward(); if (e.key === 'ArrowLeft') back() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const shown = asking ? step.before : step.after
  const names = [settings.name, ...cast.map((c) => c.name)]
  const { pending } = step.before.hand

  return (
    <div className="review">
      <header className="rv-head">
        <a className="icon-btn" href={href('historial')} aria-label={T.toList}><Icon name="atras" /></a>
        <div><h1>{T.hand(hand + 1, hands.length)}</h1><p>{T.us} {shown.scores[0]}, {T.them.toLowerCase()} {shown.scores[1]}</p></div>
        <div className="stake"><small>{T.stake}</small><b>{stakeAt(step.before, shown.hand.bet)}</b></div>
      </header>
      <HandStrip hands={hands} judged={judged} current={hand} onPick={(h) => move({ hand: h, at: 0 })} />
      <Board step={step} asking={asking} open={open} names={names} cast={cast} onToggle={() => setOpen(!open)} />
      <section className="rv-panel" aria-live="polite">
        {asking ? (
          <>
            <p><strong>{T.question}</strong> {tried ? T.stillWrong : pending ? T.event.bet(pending.by === ME ? null : names[pending.by], bets[pending.level].name) : T.questionHint}</p>
            <Options step={step} bets={bets} tried={attempt} onPick={setAttempt} />
          </>
        ) : (
          <>
            <p className="what">{mistake ? T.inGame(describe(step, open, names, bets)) : describe(step, open, names, bets)}</p>
            {verdict && <Verdict verdict={verdict} action={step.event as SeatAction} title={tried ? T.right : undefined} couldBet={verdict.couldBet && firstChance(steps, judged[hand], at) ? bets[step.before.hand.bet + 1].name : null} />}
          </>
        )}
      </section>
      <footer className="rv-foot">
        <button className="act square" onClick={back} disabled={hand === 0 && at === 0} aria-label={T.prev}><Icon name="atras" /></button>
        <button className="act" onClick={() => nextMistake && move(nextMistake)} disabled={!nextMistake}>{nextMistake ? T.nextMistake : T.noMistakes}</button>
        <button className="act gold" onClick={forward}>{!last ? T.next : lastHand ? T.finish : T.nextHand}</button>
      </footer>
    </div>
  )
}

/** Recuerda que se podía cantar solo la primera vez, y si no se cantó en toda la mano. */
const firstChance = (steps: readonly Step[], judged: readonly (Judgement | null)[], at: number) =>
  judged.findIndex((j) => j?.couldBet) === at && !steps.some((s) => s.event?.type === 'bet' && s.event.seat === ME)

function HandStrip({ hands, judged, current, onPick }: { hands: readonly Step[][]; judged: Record<number, (Judgement | null)[]>; current: number; onPick: (hand: number) => void }) {
  const active = useRef<HTMLButtonElement>(null)
  useEffect(() => { active.current?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [current])
  return (
    <ol className="rv-hands">
      {hands.map((steps, i) => {
        const winner = steps[steps.length - 1].after.hand.result?.winner ?? null
        const flawed = judged[i]?.some(isMistake) ?? false
        return <li key={i}><button ref={i === current ? active : undefined} className={`${winner === null ? '' : winner === teamOf(ME) ? 'us' : 'them'} ${flawed ? 'flawed' : ''}`} aria-current={i === current ? 'step' : undefined} aria-label={T.handChip(i + 1, winner === null ? null : winner === teamOf(ME), flawed)} onClick={() => onPick(i)}>{i + 1}</button></li>
      })}
    </ol>
  )
}

function Board({ step, asking, open, names, cast, onToggle }: { step: Step; asking: boolean; open: boolean; names: string[]; cast: readonly CharacterSpec[]; onToggle: () => void }) {
  const { event, before, after } = step
  const state = asking ? before : after
  // Al cerrar una ronda, el motor ya abre la siguiente: aquí se enseña la que se acaba de jugar.
  const { plays } = state.hand.rounds[before.hand.rounds.length - 1]
  const top = Math.max(0, ...plays.map((p) => strength(p.card)))
  const actor = event && !asking ? event.seat : null
  const turn = asking ? ME : actor
  return (
    <main className="felt rv-felt">
      <button className="rv-open" aria-pressed={open} onClick={onToggle}><Icon name="ojo" />{open ? T.hideAll : T.showAll}</button>
      {[0, 1, 2, 3].map((seat) => {
        const cards = [...state.hand.cards[seat]].sort((a, b) => strength(b) - strength(a))
        const visible = event?.type === 'sena' && event.seat === seat && (open || event.seenBy.includes(ME))
        return (
          <div key={seat} className={`rv-seat ${PLACES[seat]} ${turn === seat ? 'turn' : ''}`}>
            {seat !== ME && <div className="face"><Portrait who={cast[seat - 1]} gesture={visible ? senaById(event.sena).gestureId : null} glance="frente" /></div>}
            <p className="name">{names[seat]}{state.hand.mano === seat && <span className="tag">mano</span>}</p>
            <div className="rv-cards" aria-label={T.cards(cards.length)}>{cards.map((c) => (seat === ME || open ? <PlayingCard key={c} card={c} /> : <CardBack key={c} />))}</div>
          </div>
        )
      })}
      <div className="rv-trick">
        {plays.map((p) => <div key={p.card} className={`${PLACES[p.seat]} ${strength(p.card) === top ? 'top' : ''}`} title={names[p.seat]}><PlayingCard card={p.card} /></div>)}
      </div>
    </main>
  )
}

function Options({ step, bets, tried, onPick }: { step: Step; bets: Cantos['bets']; tried: SeatAction | 'ver' | null; onPick: (a: SeatAction | 'ver') => void }) {
  const { before } = step
  const legal = legalActions(before, ME)
  const options: { label: string; action: SeatAction }[] = legal.answer
    ? [
        { label: T.quiero, action: { type: 'answer', seat: ME, answer: 'quiero' } },
        { label: T.noQuiero, action: { type: 'answer', seat: ME, answer: 'no-quiero' } },
        ...(legal.raise ? [{ label: bets[before.hand.pending!.level + 1].name, action: { type: 'answer', seat: ME, answer: 'subir' } as const }] : []),
      ]
    : [{ label: T.alVerPlay, action: { type: 'al-ver', seat: ME, play: true } }, { label: T.alVerFold, action: { type: 'al-ver', seat: ME, play: false } }]
  const same = (a: SeatAction) => JSON.stringify(a) === JSON.stringify(tried)
  return (
    <>
      {legal.play ? (
        <div className="rv-pick">{[...before.hand.cards[ME]].sort((a, b) => strength(b) - strength(a)).map((card) => {
          const action: SeatAction = { type: 'play', seat: ME, card }
          return <button key={card} className={same(action) ? 'wrong' : ''} aria-label={cardName(card)} onClick={() => onPick(action)}><PlayingCard card={card} /></button>
        })}</div>
      ) : <div className="controls">{options.map((o) => <button key={o.label} className="act red" disabled={same(o.action)} onClick={() => onPick(o.action)}>{o.label}</button>)}</div>}
      <button className="rv-reveal" onClick={() => onPick('ver')}>{T.reveal}</button>
    </>
  )
}

function Verdict({ verdict: v, action, title, couldBet }: { verdict: Judgement; action: SeatAction; title?: string; couldBet: string | null }) {
  if (v.level === 'forzada' && !couldBet) return null
  let why: string
  if (v.level === 'farol') why = T.bluff(v.chance)
  else if (v.obeyed) why = T.obeyed
  else if (action.type === 'play' && v.best.type === 'play' && isMistake(v)) why = T.betterCard(cardWithArticle(v.best.card), v.bestChance, cardWithArticle(action.card), v.chance)
  else if (v.needed !== undefined) why = T.threshold(v.chance, v.needed)
  else why = T.chance(v.chance)
  return (
    <div className={`rv-verdict ${title ? 'buena' : v.level}`}>
      <strong>{title ?? T.level[v.level]}</strong>
      <p>{why}{couldBet && ` ${T.couldBet(couldBet)}`}</p>
    </div>
  )
}

function describe({ event, before, after }: Step, open: boolean, names: readonly string[], bets: Cantos['bets']): string {
  const E = T.event
  if (!event) return E.deal(after.hand.mano === ME ? null : names[after.hand.mano])
  const who = event.seat === ME ? null : names[event.seat]
  const text: string[] = []
  switch (event.type) {
    case 'play': {
      text.push(E.play(who, cardWithArticle(event.card)))
      const { winner } = after.hand.rounds[before.hand.rounds.length - 1]
      if (winner !== null) text.push(winner === 'tie' ? E.round.tie : winner === teamOf(ME) ? E.round.us : E.round.them)
      break
    }
    case 'bet': text.push(E.bet(who, bets[after.hand.pending!.level].name)); break
    case 'answer': text.push(event.answer === 'subir' ? E.subir(who, bets[after.hand.pending!.level].name) : E[event.answer](who)); break
    case 'al-ver': text.push(event.play ? E.alVerPlay(who) : E.alVerFold(who)); break
    case 'say': text.push(E.say(who, event.speech === 'quieres' ? '¿Quieres?' : PHRASES[event.speech])); break
    case 'sena': {
      const seen = event.seenBy.includes(ME)
      if (who && !seen && !open) { text.push(E.senaMissed(who)); break }
      text.push(E.sena(who, senaById(event.sena).card))
      // Si era falsa o quién la vio solo se sabe con las cartas a la vista.
      if (open && !isHonest(event.sena, before.hand.cards[event.seat])) text.push(E.senaFalse)
      if (open || !who) text.push(E.seenBy(event.seenBy.map((s) => (s === ME ? E.you : names[s]))))
    }
  }
  const { result } = after.hand
  if (result && !before.hand.result) text.push(E.end(result.winner === null ? null : result.winner === teamOf(ME), result.points))
  return text.join(' ')
}
