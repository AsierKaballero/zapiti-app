import { useEffect, useMemo, useRef, useState } from 'react'
import type { Judgement } from '../ai'
import { go, href } from '../app/router'
import { betTexts, type BetText } from '../content/cantos'
import { castOf, type CharacterSpec } from '../content/characters'
import { isHonest, legalActions, senaById, stakeAt, strength, teamOf, type Seat, type SeatAction } from '../engine'
import { gameId, type ArchivedGame } from '../history/archive'
import { replayHand, type Step } from '../history/log'
import { isMistake, judgeHand, judgeStep } from '../history/review'
import { cardName, cardWithArticle, type Messages } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'
import { CardBack, PlayingCard } from '../ui/PlayingCard'
import { Retrato } from '../ui/Retrato'

const ME: Seat = 0
/** De probabilidad a «veces de cada 10». */
const ten = (p: number) => Math.round(p * 10)
const PLACES = ['abajo', 'derecha', 'arriba', 'izquierda'] as const

export function Review({ id }: { id: string }) {
  const { t } = useI18n()
  const [games] = useStored('games')
  const game = games.find((g) => gameId(g) === id)
  const hands = useMemo(() => {
    try { return game?.hands.map((h) => replayHand(game.rules, h)) ?? null } catch { return null }
  }, [game])
  if (!game || !hands?.length) return <Page title={t.review.missing} back={href('historial')}><p>{t.review.missingBody}</p><a className="btn primary" href={href('historial')}>{t.review.toList}</a></Page>
  return <Player game={game} hands={hands} />
}

/** Valoraciones por mano. Se calculan de una en una para que la pantalla responda desde el principio. */
function useJudgements(hands: readonly (readonly Step[])[], first: number) {
  const [done, setDone] = useState<Record<number, (Judgement | null)[]>>(() => ({ [first]: judgeHand(hands[first], ME) }))
  const next = hands[first] && !done[first] ? first : hands.findIndex((_, i) => !done[i])
  useEffect(() => {
    if (next < 0) return
    const timer = setTimeout(() => setDone((d) => ({ ...d, [next]: judgeHand(hands[next], ME) })), 20)
    return () => clearTimeout(timer)
  }, [hands, next])
  return done
}

function Player({ game, hands }: { game: ArchivedGame; hands: (readonly Step[])[] }) {
  const { t } = useI18n()
  const [settings] = useStored('settings')
  const bets = betTexts(settings.cantos, t)
  const cast = useMemo(() => castOf(game), [game])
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
  const names = [settings.name || t.common.you, ...cast.map((c) => c.name)]
  const { pending } = step.before.hand

  return (
    <div className="review">
      <header className="rv-head">
        <a className="icon-btn" href={href('historial')} aria-label={t.review.toList}><Icon name="atras" /></a>
        <div><h1>{t.review.hand(hand + 1, hands.length)}</h1><p>{t.review.score(shown.scores[0], shown.scores[1])}</p></div>
        <div className="stake"><small>{t.table.stake}</small><b>{stakeAt(step.before, shown.hand.bet)}</b></div>
      </header>
      <HandStrip hands={hands} judged={judged} current={hand} onPick={(h) => move({ hand: h, at: 0 })} />
      <Board step={step} asking={asking} open={open} names={names} cast={cast} onToggle={() => setOpen(!open)} />
      <section className="rv-panel" aria-live="polite">
        {asking ? (
          <>
            <p><strong>{t.review.question}</strong> {tried ? t.review.stillWrong : pending ? t.review.event.bet(pending.by === ME ? null : names[pending.by], bets[pending.level].name) : t.review.questionHint}</p>
            <Options step={step} bets={bets} tried={attempt} onPick={setAttempt} />
          </>
        ) : (
          <>
            <p className="what">{mistake ? t.review.inGame(describe(t, step, open, names, bets)) : describe(t, step, open, names, bets)}</p>
            {verdict && <Verdict verdict={verdict} action={step.event as SeatAction} title={tried ? t.learn.right : undefined} couldBet={verdict.couldBet && firstChance(steps, judged[hand], at) ? bets[step.before.hand.bet + 1].name : null} />}
          </>
        )}
      </section>
      <footer className="rv-foot">
        <button className="act square" onClick={back} disabled={hand === 0 && at === 0} aria-label={t.review.prev}><Icon name="atras" /></button>
        <button className="act" onClick={() => nextMistake && move(nextMistake)} disabled={!nextMistake}>{nextMistake ? t.review.nextMistake : t.review.noMistakes}</button>
        <button className="act gold" onClick={forward}>{!last ? t.review.next : lastHand ? t.review.finish : t.review.nextHand}</button>
      </footer>
    </div>
  )
}

/** Recuerda que se podía cantar solo la primera vez, y si no se cantó en toda la mano. */
const firstChance = (steps: readonly Step[], judged: readonly (Judgement | null)[], at: number) =>
  judged.findIndex((j) => j?.couldBet) === at && !steps.some((s) => s.event?.type === 'bet' && s.event.seat === ME)

function HandStrip({ hands, judged, current, onPick }: { hands: readonly (readonly Step[])[]; judged: Record<number, (Judgement | null)[]>; current: number; onPick: (hand: number) => void }) {
  const { t } = useI18n()
  const active = useRef<HTMLButtonElement>(null)
  useEffect(() => { active.current?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [current])
  return (
    <ol className="rv-hands">
      {hands.map((steps, i) => {
        const winner = steps[steps.length - 1].after.hand.result?.winner ?? null
        const flawed = judged[i]?.some(isMistake) ?? false
        return <li key={i}><button ref={i === current ? active : undefined} className={`${winner === null ? '' : winner === teamOf(ME) ? 'us' : 'them'} ${flawed ? 'flawed' : ''}`} aria-current={i === current ? 'step' : undefined} aria-label={[t.review.hand(i + 1, hands.length), winner === null ? t.table.noHand : winner === teamOf(ME) ? t.table.ours : t.table.theirs, flawed && t.review.flawed].filter(Boolean).join(', ')} onClick={() => onPick(i)}>{i + 1}</button></li>
      })}
    </ol>
  )
}

function Board({ step, asking, open, names, cast, onToggle }: { step: Step; asking: boolean; open: boolean; names: string[]; cast: readonly CharacterSpec[]; onToggle: () => void }) {
  const { t } = useI18n()
  const { event, before, after } = step
  const state = asking ? before : after
  // Al cerrar una ronda, el motor ya abre la siguiente: aquí se enseña la que se acaba de jugar.
  const { plays } = state.hand.rounds[before.hand.rounds.length - 1]
  const top = Math.max(0, ...plays.map((p) => strength(p.card)))
  const actor = event && !asking ? event.seat : null
  const turn = asking ? ME : actor
  return (
    <main className="felt rv-felt">
      <button className="rv-open" aria-pressed={open} onClick={onToggle}><Icon name="ojo" />{open ? t.review.hideAll : t.review.showAll}</button>
      {[0, 1, 2, 3].map((seat) => {
        const cards = [...state.hand.cards[seat]].sort((a, b) => strength(b) - strength(a))
        const visible = event?.type === 'sena' && event.seat === seat && (open || event.seenBy.includes(ME))
        return (
          <div key={seat} className={`rv-seat ${PLACES[seat]} ${turn === seat ? 'turn' : ''}`}>
            {seat !== ME && <div className="face"><Retrato who={cast[seat - 1]} gesture={visible ? senaById(event.sena).gestureId : null} /></div>}
            <p className="name">{names[seat]}{state.hand.mano === seat && <span className="tag">{t.table.mano}</span>}</p>
            <div className="rv-cards" aria-label={t.table.cards(cards.length)}>{cards.map((c) => (seat === ME || open ? <PlayingCard key={c} card={c} /> : <CardBack key={c} />))}</div>
          </div>
        )
      })}
      <div className="rv-trick">
        {plays.map((p) => <div key={p.card} className={`${PLACES[p.seat]} ${strength(p.card) === top ? 'top' : ''}`} title={names[p.seat]}><PlayingCard card={p.card} /></div>)}
      </div>
    </main>
  )
}

function Options({ step, bets, tried, onPick }: { step: Step; bets: readonly BetText[]; tried: SeatAction | 'ver' | null; onPick: (a: SeatAction | 'ver') => void }) {
  const { t } = useI18n()
  const { before } = step
  const legal = legalActions(before, ME)
  const options: { label: string; action: SeatAction }[] = legal.answer
    ? [
        { label: t.table.quiero, action: { type: 'answer', seat: ME, answer: 'quiero' } },
        { label: t.table.noQuiero, action: { type: 'answer', seat: ME, answer: 'no-quiero' } },
        ...(legal.raise ? [{ label: bets[before.hand.pending!.level + 1].name, action: { type: 'answer', seat: ME, answer: 'subir' } as const }] : []),
      ]
    : [{ label: t.table.alVerPlay, action: { type: 'al-ver', seat: ME, play: true } }, { label: t.review.fold, action: { type: 'al-ver', seat: ME, play: false } }]
  const same = (a: SeatAction) => JSON.stringify(a) === JSON.stringify(tried)
  return (
    <>
      {legal.play ? (
        <div className="rv-pick">{[...before.hand.cards[ME]].sort((a, b) => strength(b) - strength(a)).map((card) => {
          const action: SeatAction = { type: 'play', seat: ME, card }
          return <button key={card} className={same(action) ? 'wrong' : ''} aria-label={cardName(t, card)} onClick={() => onPick(action)}><PlayingCard card={card} /></button>
        })}</div>
      ) : <div className="controls">{options.map((o) => <button key={o.label} className="act red" disabled={same(o.action)} onClick={() => onPick(o.action)}>{o.label}</button>)}</div>}
      <button className="rv-reveal" onClick={() => onPick('ver')}>{t.review.reveal}</button>
    </>
  )
}

function Verdict({ verdict: v, action, title, couldBet }: { verdict: Judgement; action: SeatAction; title?: string; couldBet: string | null }) {
  const { t } = useI18n()
  if (v.level === 'forzada' && !couldBet) return null
  let why: string
  if (v.level === 'farol') why = t.review.bluff(ten(v.chance))
  else if (v.obeyed) why = t.review.obeyed
  else if (action.type === 'play' && v.best.type === 'play' && isMistake(v)) why = t.review.betterCard(cardWithArticle(t, v.best.card), ten(v.bestChance), cardWithArticle(t, action.card), ten(v.chance))
  else if (v.needed !== undefined) why = t.review.threshold(ten(v.chance), Math.max(1, ten(v.needed)))
  else why = t.review.chance(ten(v.chance))
  return (
    <div className={`rv-verdict ${title ? 'buena' : v.level}`}>
      <strong>{title ?? t.review.level[v.level]}</strong>
      <p>{why}{couldBet && ` ${t.review.couldBet(couldBet)}`}</p>
    </div>
  )
}

function describe(t: Messages, { event, before, after }: Step, open: boolean, names: readonly string[], bets: readonly BetText[]): string {
  const E = t.review.event
  if (!event) return E.deal(after.hand.mano === ME ? null : names[after.hand.mano])
  const who = event.seat === ME ? null : names[event.seat]
  const text: string[] = []
  switch (event.type) {
    case 'play': {
      text.push(E.play(who, cardWithArticle(t, event.card)))
      const { winner } = after.hand.rounds[before.hand.rounds.length - 1]
      if (winner !== null) text.push(winner === 'tie' ? E.roundTied : winner === teamOf(ME) ? E.roundUs : E.roundThem)
      break
    }
    case 'bet': text.push(E.bet(who, bets[after.hand.pending!.level].name)); break
    case 'answer': text.push(event.answer === 'subir' ? E.raise(who, bets[after.hand.pending!.level].name) : event.answer === 'quiero' ? E.quiero(who) : E.noQuiero(who)); break
    case 'al-ver': text.push(event.play ? E.alVerPlay(who) : E.alVerFold(who)); break
    case 'say': text.push(E.say(who, t.speech[event.speech])); break
    case 'aviso': text.push(E.say(who, t.table.tell(names[event.about.from], t.senas[event.about.sena].toLowerCase()))); break
    case 'sena': {
      const seen = event.seenBy.includes(ME)
      if (who && !seen && !open) { text.push(E.senaMissed(who)); break }
      text.push(E.sena(who, t.senas[event.sena]))
      // Si era falsa o quién la vio solo se sabe con las cartas a la vista.
      if (open && !isHonest(event.sena, before.hand.cards[event.seat])) text.push(E.senaFalse)
      if (open || !who) text.push(E.seenBy(event.seenBy.map((s) => (s === ME ? E.you : names[s]))))
    }
  }
  const { result } = after.hand
  if (result && !before.hand.result) {
    const chinos = t.settings.chinos(result.points)
    text.push(result.winner === null ? E.nobody : result.winner === teamOf(ME) ? E.endUs(chinos) : E.endThem(chinos))
  }
  return text.join(' ')
}
