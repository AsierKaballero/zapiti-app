import { useEffect, useState } from 'react'
import { LADDER } from '../content/cantos'
import { CHARACTERS } from '../content/characters'
import { HIERARCHY, senaById, type SenaId } from '../engine'
import type { Visual } from '../learn/types'
import { Coins } from './Coins'
import { PlayingCard } from './PlayingCard'
import { Portrait } from './Portrait'

export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'cards': return <div className="v-cards">{visual.cards.map((c) => <PlayingCard key={c} card={c} />)}</div>
    case 'hierarchy': return <Hierarchy compact />
    case 'rounds': return <ol className="v-rounds">{visual.rounds.map((r, i) => <li key={i} className={r}><span>{i + 1}ª</span>{r === 'empate' ? 'Empate' : r === 'nosotros' ? 'Nosotros' : 'Ellos'}</li>)}</ol>
    case 'ladder': return <ol className="v-ladder">{LADDER.map((b) => <li key={b.name}><b>{b.value}</b>{b.name}</li>)}</ol>
    case 'coins': return <div className="v-coins"><Coins points={visual.points} /></div>
    case 'sena': return <SenaFace key={`${visual.sena}${visual.flash}`} sena={visual.sena} flash={visual.flash} />
  }
}

function SenaFace({ sena, flash }: { sena: SenaId; flash?: boolean }) {
  const [shown, setShown] = useState(!flash)
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    if (!flash) return
    const on = setTimeout(() => setShown(true), 1100)
    const off = setTimeout(() => setShown(false), 2100)
    return () => { clearTimeout(on); clearTimeout(off) }
  }, [flash, turn])
  return (
    <div className="v-sena">
      <Portrait who={CHARACTERS[0]} gesture={shown ? senaById(sena).gestureId : null} glance="frente" label="Vitoria te hace una seña" />
      {flash && <button className="btn quiet" onClick={() => setTurn((t) => t + 1)}>Que la repita</button>}
    </div>
  )
}

export function Hierarchy({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={`hierarchy ${compact ? 'compact' : ''}`}>
      {HIERARCHY.map((g, i) => (
        <li key={g.name}>
          <span className="pos">{i + 1}</span>
          <div className="who"><strong>{g.name}</strong>{!compact && <small>{g.note ?? 'Empatan entre sí'}</small>}</div>
          <div className="mini">{(compact ? g.cards.slice(0, 1) : g.cards).map((c) => <PlayingCard key={c} card={c} />)}</div>
        </li>
      ))}
    </ol>
  )
}
