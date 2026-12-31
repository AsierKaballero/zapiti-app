import { useRef, useState } from 'react'
import { strength, type CardId } from '../../engine'
import { cardName } from '../../i18n'
import { useI18n } from '../../i18n/useI18n'
import { PlayingCard } from '../../ui/PlayingCard'

/** Lo que hay que arrastrar hacia la mesa para echar la carta, y velocidad (px/ms) con la que basta un golpe de dedo. */
const THROW = 70, FLICK = 0.55, SLOP = 8

/** Tus cartas: se echan con un toque, con el teclado o arrastrándolas hacia la mesa. */
export function HandCards({ cards, enabled, onPlay }: { cards: readonly CardId[]; enabled: boolean; onPlay: (card: CardId) => void }) {
  const { t } = useI18n()
  const drag = useRef<{ id: number; x: number; y: number; at: number } | null>(null)
  /** Tras arrastrar, el navegador aún manda un clic: no cuenta como toque. */
  const dragged = useRef(false)
  const [moving, setMoving] = useState<{ card: CardId; dx: number; dy: number } | null>(null)
  const drop = () => { drag.current = null; setMoving(null) }
  return (
    <div className="hand" aria-label={t.table.hand}>
      {[...cards].sort((a, b) => strength(b) - strength(a)).map((c) => {
        const held = moving?.card === c ? moving : null
        return (
          <button
            key={c} data-card={c} disabled={!enabled} aria-label={t.table.play(cardName(t, c))}
            className={held ? 'held' : undefined} style={held ? { transform: `translate(${held.dx}px, ${held.dy}px)` } : undefined}
            onPointerDown={(e) => { if (!enabled || !e.isPrimary) return; dragged.current = false; drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp }; e.currentTarget.setPointerCapture(e.pointerId) }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d || d.id !== e.pointerId) return
              const dx = e.clientX - d.x, dy = e.clientY - d.y
              if (!dragged.current && Math.hypot(dx, dy) < SLOP) return
              dragged.current = true
              setMoving({ card: c, dx, dy: Math.min(dy, 12) })
            }}
            onPointerUp={(e) => {
              const d = drag.current
              if (!d || d.id !== e.pointerId) return
              const up = d.y - e.clientY
              // La carta sale de donde está el dedo: se suelta después de jugarla.
              if (dragged.current && (up > THROW || (up > 24 && up / (e.timeStamp - d.at) > FLICK))) onPlay(c)
              drop()
            }}
            onPointerCancel={drop}
            onClick={() => { if (dragged.current) { dragged.current = false; return } onPlay(c) }}
          ><PlayingCard card={c} /></button>
        )
      })}
    </div>
  )
}
