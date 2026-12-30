import { useEffect, useState } from 'react'
import { CHARACTERS } from '../content/characters'
import { BETS, HIERARCHY, senaById, type SenaId } from '../engine'
import { useI18n } from '../i18n/useI18n'
import type { Visual } from '../learn/types'
import { Coins } from './Coins'
import { PlayingCard } from './PlayingCard'
import { fotoDe, Retrato } from './Retrato'

export function VisualView({ visual }: { visual: Visual }) {
  const { t } = useI18n()
  switch (visual.kind) {
    case 'cards': return <div className="v-cards">{visual.cards.map((c) => <PlayingCard key={c} card={c} />)}</div>
    case 'hierarchy': return <Hierarchy compact />
    case 'rounds': return <ol className="v-rounds">{visual.rounds.map((r, i) => <li key={i} className={r}><span>{t.common.nth(i + 1)}</span>{r === 'empate' ? t.common.tie : r === 'nosotros' ? t.common.us : t.common.them}</li>)}</ol>
    case 'ladder': return <ol className="v-ladder">{BETS.map((value, level) => <li key={value}><b>{value}</b>{t.bets[level]}</li>)}</ol>
    case 'coins': return <div className="v-coins"><Coins points={visual.points} /></div>
    case 'sena': return <SenaFace key={`${visual.sena}${visual.flash}`} sena={visual.sena} flash={visual.flash} />
  }
}

function SenaFace({ sena, flash }: { sena: SenaId; flash?: boolean }) {
  const { t } = useI18n()
  const [shown, setShown] = useState(!flash)
  const [turn, setTurn] = useState(0)
  // La foto de la seña tiene que estar lista antes de enseñarla un instante.
  useEffect(() => { new Image().src = fotoDe(CHARACTERS[0].id, senaById(sena).gestureId) }, [sena])
  useEffect(() => {
    if (!flash) return
    const on = setTimeout(() => setShown(true), 1100)
    const off = setTimeout(() => setShown(false), 2100)
    return () => { clearTimeout(on); clearTimeout(off) }
  }, [flash, turn])
  return (
    <div className="v-sena">
      <Retrato who={CHARACTERS[0]} gesture={shown ? senaById(sena).gestureId : null} label={t.learn.signing} />
      {flash && <button className="btn quiet" onClick={() => setTurn((n) => n + 1)}>{t.learn.again}</button>}
    </div>
  )
}

export function Hierarchy({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  return (
    <ol className={`hierarchy ${compact ? 'compact' : ''}`}>
      {HIERARCHY.map((g, i) => (
        <li key={g.strength}>
          <span className="pos">{i + 1}</span>
          <div className="who"><strong>{t.hierarchy[g.strength].name}</strong>{!compact && <small>{t.hierarchy[g.strength].note || t.hierarchyTie}</small>}</div>
          <div className="mini">{(compact ? g.cards.slice(0, 1) : g.cards).map((c) => <PlayingCard key={c} card={c} />)}</div>
        </li>
      ))}
    </ol>
  )
}
