import type { BetText } from '../../content/cantos'
import type { CharacterSpec } from '../../content/characters'
import { styleOf } from '../../content/styles'
import { senaById, strength, type Seat } from '../../engine'
import { cardWithArticle } from '../../i18n'
import { useI18n } from '../../i18n/useI18n'
import { EXPRESSIONS, type TableSnapshot } from '../../table'
import { CardBack, PlayingCard } from '../../ui/PlayingCard'
import { TreatArt } from '../../ui/TreatArt'
import { Portrait, type Glance } from '../../ui/Portrait'
import { expressionOf, speechOf, tellOf } from './voice'

/** Orden en pantalla: abajo tú, a la derecha el siguiente, enfrente tu compañero. */
const PLACES = ['abajo', 'derecha', 'arriba', 'izquierda'] as const

const GLANCES: Record<Seat, Partial<Record<Seat, Glance>>> = {
  1: { 0: 'frente', 2: 'arriba', 3: 'izquierda' },
  2: { 0: 'frente', 1: 'derecha', 3: 'izquierda' },
  3: { 0: 'frente', 1: 'derecha', 2: 'arriba' },
}

export function SeatView({ seat, who, snap, names, bets, cry, labels, read, onLook }: { seat: Seat; who: CharacterSpec; snap: TableSnapshot; names: string[]; bets: readonly BetText[]; cry?: number; labels: boolean; /** Ya sabes qué significa su gesto. */ read: boolean; onLook: () => void }) {
  const { t } = useI18n()
  const { view, watched } = snap
  const looking = watched?.seat === seat ? watched : null
  const bubble = snap.bubbles.findLast((b) => b.seat === seat)
  const line = bubble && (cry === bubble.id ? null : 'bet' in bubble ? bets[bubble.bet].call : 'about' in bubble ? tellOf(t, bubble.about, names) : 'express' in bubble ? expressionOf(t, bubble, names) : speechOf(t, bubble.speech, who.id))
  const express = bubble && 'express' in bubble ? bubble.express : undefined
  const treat = view.phase.startsWith('fin') ? undefined : snap.treats.find((x) => x.to === seat)
  const sena = looking?.sena ? senaById(looking.sena) : null
  const { tell, shows } = styleOf(who)
  const lookText = !looking ? '' : looking.lookingAt === null ? t.table.looksTable : looking.lookingAt === 0 ? t.table.looksYou : t.table.looksAt(names[looking.lookingAt])
  // El gesto se describe sin decir qué significa hasta que lo has aprendido en su ficha.
  const caption = sena ? <strong>{labels ? t.senas[sena.id] : t.table.sena}</strong> : looking?.nod ? <strong className="nods">{t.table.nods}</strong> : looking?.tell && (labels || read) ? <em>{t.tells[tell]}{read && `. ${t.logros.hints[shows]}`}</em> : lookText
  return (
    <div data-seat={seat} data-express={express} className={`seat ${PLACES[seat]} ${looking ? 'watched' : ''} ${looking?.nod ? 'nodding' : ''} ${view.turn === seat && view.phase === 'jugar' ? 'turn' : ''}`}>
      <button className="face" onClick={onLook} aria-pressed={!!looking} aria-label={looking ? t.table.stopLooking(who.name) : t.table.look(who.name)}>
        <Portrait who={who} gesture={sena?.gestureId ?? null} tell={looking?.tell && !sena ? tell : null} glance={looking && looking.lookingAt !== null ? GLANCES[seat][looking.lookingAt] : 'abajo'} />
      </button>
      <p className="name">{who.name}{view.mano === seat && <span className="tag">{t.table.mano}</span>}</p>
      <div className="backs" aria-label={t.table.cards(view.cardCounts[seat])}>{Array.from({ length: view.cardCounts[seat] }, (_, i) => <CardBack key={i} />)}</div>
      {treat && <TreatArt key={treat.id} item={treat.item} />}
      {looking && <p className="caption" role="status">{caption}</p>}
      {bubble && line && <p key={bubble.id} className={`bubble ${'about' in bubble ? 'callout' : express && EXPRESSIONS[express].kind !== 'frase' ? 'deed' : ''}`}>{line}{read && 'speech' in bubble && bubble.speech === 'delata' && <small>{t.logros.hints[shows]}</small>}</p>}
    </div>
  )
}

export function Trick({ snap, names }: { snap: TableSnapshot; names: string[] }) {
  const { shownRound } = snap
  const { t } = useI18n()
  const top = Math.max(0, ...shownRound.plays.map((p) => strength(p.card)))
  const last = shownRound.plays.at(-1)
  return (
    <>
      <p className="solo-voz" role="status">{last && t.review.event.play(last.seat === 0 ? null : names[last.seat], cardWithArticle(t, last.card))}</p>
      <div className="trick">
        {shownRound.plays.map((p) => <div key={p.card} className={`played ${PLACES[p.seat]} ${strength(p.card) === top ? 'top' : ''}`} title={names[p.seat]}><PlayingCard card={p.card} /></div>)}
      </div>
    </>
  )
}

export function RoundDots({ snap }: { snap: TableSnapshot }) {
  const { t } = useI18n()
  const results = snap.view.rounds.filter((r) => r.winner !== null)
  return (
    <ol className="round-dots" aria-label={t.table.rounds}>{[0, 1, 2].map((i) => { const w = results[i]?.winner; return <li key={i} className={w === undefined ? '' : w === 'tie' ? 'tie' : w === 0 ? 'us' : 'them'} aria-label={w === undefined ? t.table.toPlay : w === 'tie' ? t.common.tie : w === 0 ? t.table.ours : t.table.theirs} /> })}</ol>
  )
}

export function Status({ snap, names, bets }: { snap: TableSnapshot; names: string[]; bets: readonly BetText[] }) {
  const { t } = useI18n()
  const { view, shownRound, canAct } = snap
  let text: string
  if (snap.mySena) text = t.table.signing(t.gestures[senaById(snap.mySena).gestureId])
  else if (snap.senaReply) text = (snap.senaReply === 'vista' ? t.table.replySeen : t.table.replyMissed)(names[2])
  else if (view.legal.alVer) text = t.table.alVer
  else if (view.legal.answer) text = snap.delegated ? t.table.decides(names[2]) : t.table.calls(names[view.pending!.by], bets[view.pending!.level].name)
  else if (view.phase === 'responder') text = t.table.thinking
  else if (shownRound.winner !== null) text = shownRound.winner === 'tie' ? t.table.roundTied : shownRound.winner === 0 ? t.table.roundUs : t.table.roundThem
  else if (snap.senaTime && !(view.legal.play && canAct)) text = t.table.senaTime
  else if (view.legal.play) text = snap.senaTime ? t.table.youOpen : t.table.yourTurn
  else text = t.table.turnOf(names[view.turn])
  return <p className={`status ${!snap.mySena && snap.senaReply ? snap.senaReply : ''}`} role="status">{text}</p>
}
