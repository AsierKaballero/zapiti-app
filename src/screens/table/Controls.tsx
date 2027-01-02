import { useEffect, useRef, type PointerEvent } from 'react'
import type { SeenSena } from '../../ai'
import type { BetText } from '../../content/cantos'
import type { CharacterSpec } from '../../content/characters'
import { BETS, isHonest, MAX_BET, SENAS, stakeAt, type SenaId } from '../../engine'
import { useI18n } from '../../i18n/useI18n'
import type { TableClient, TableSnapshot } from '../../table'
import { Icon } from '../../ui/bits'
import type { ControlId } from '../../guide/hands'
import { TalkTray } from './TalkTray'
import { tellOf } from './voice'

export type Tray = 'senas' | 'hablar' | null

interface Props { snap: TableSnapshot; bets: readonly BetText[]; table: TableClient; tray: Tray; setTray: (t: Tray) => void; partner: CharacterSpec; names: readonly string[]; /** Con un compañero aprendiz basta un toque para hacer una seña. */ easy: boolean; onTip?: () => void; tip: string | null; /** Qué botones se enseñan; los de contestar salen siempre. */ shows: (id: ControlId) => boolean }

export function Controls({ snap, bets, table, tray, setTray, partner, names, easy, onTip, tip, shows }: Props) {
  const { t } = useI18n()
  const { view } = snap
  const { legal, pending } = view
  if (legal.alVer)
    return <div className="controls"><button className="act gold" onClick={() => table.send({ type: 'al-ver', play: true })}>{t.table.alVerPlay}</button><button className="act" onClick={() => table.send({ type: 'al-ver', play: false })}>{t.table.alVerFold(view.rules.alVerFold)}</button></div>

  const answering = legal.answer && !snap.delegated
  const tell = (about: SeenSena) => { table.send({ type: 'aviso', about }); setTray(null) }
  // Al contestar hay poco sitio: se ofrece la última y, al contarla, la anterior.
  const latest = snap.tellable.at(-1)
  const next = Math.min(view.bet + 1, MAX_BET)
  return (
    <>
      {tip && <p className="tip" role="status">{tip}</p>}
      {answering && latest && shows('hablar') && <div className="tells"><button className="chip" title={t.table.tellHint(partner.name)} onClick={() => tell(latest)}><Icon name="voz" />{tellOf(t, latest, names)}</button></div>}
      <div className="deck">
        {!answering && tray === 'senas' && <SenaTray table={table} mine={(s) => isHonest(s, view.cards)} easy={easy} onDone={() => setTray(null)} />}
        {!answering && tray === 'hablar' && <TalkTray snap={snap} table={table} partner={partner} names={names} onDone={() => setTray(null)} />}
        {(answering || shows('apuesta') || shows('senas') || shows('hablar') || (onTip && shows('consejo'))) && <div className={`controls ${answering ? 'answering' : ''}`}>
          {answering && pending ? (
            <>
              <button data-control="quiero" className="act gold" onClick={() => table.send({ type: 'answer', answer: 'quiero' })}>{t.table.quiero}<small>{t.table.atStake(BETS[pending.level])}</small></button>
              <button className="act" onClick={() => table.send({ type: 'answer', answer: 'no-quiero' })}>{t.table.noQuiero}<small>{t.table.giveUp(stakeAt(view, pending.level - 1))}</small></button>
              {legal.raise && <button className="act red" onClick={() => table.send({ type: 'answer', answer: 'subir' })}>{bets[pending.level + 1].name}<small>{t.table.atStake(BETS[pending.level + 1])}</small></button>}
              <button className="act" onClick={() => table.send({ type: 'delegate' })}>{t.table.quieres}<small>{partner.name}</small></button>
            </>
          ) : (
            <>
              {shows('apuesta') && <button data-control="apuesta" className="act red" title={t.table.betHint(BETS[next], view.stake)} disabled={!legal.bet || !snap.canAct} onClick={() => table.send({ type: 'bet' })}>{bets[next].name}</button>}
              {shows('senas') && <button data-control="senas" className="act" aria-expanded={tray === 'senas'} onClick={() => setTray(tray === 'senas' ? null : 'senas')}><Icon name="ojo" />{t.table.senaButton}</button>}
              {shows('hablar') && <button className="act" aria-expanded={tray === 'hablar'} onClick={() => setTray(tray === 'hablar' ? null : 'hablar')}><Icon name="voz" />{t.table.talk}{snap.tellable.length > 0 && <span className="badge" role="img" aria-label={t.table.tellHint(partner.name)}>{snap.tellable.length}</span>}</button>}
            </>
          )}
          {onTip && shows('consejo') && <button className="act square" aria-label={t.table.tip} disabled={!(answering || (legal.play && snap.canAct))} onClick={onTip}><Icon name="idea" /></button>}
        </div>}
      </div>
    </>
  )
}

/** La seña dura lo que la mantengas pulsada. */
function SenaTray({ table, mine, easy, onDone }: { table: TableClient; mine: (s: SenaId) => boolean; easy: boolean; onDone: () => void }) {
  const { t } = useI18n()
  const holding = useRef(false)
  const start = (sena: SenaId) => { if (!holding.current) { holding.current = true; table.send({ type: 'sena', sena }) } }
  const end = () => { if (holding.current) { holding.current = false; table.send({ type: 'sena-end' }); onDone() } }
  // El lector de pantalla activa el botón sin pulsarlo: la seña dura un instante fijo.
  const timer = useRef(0)
  const tap = (sena: SenaId) => { start(sena); clearTimeout(timer.current); timer.current = window.setTimeout(end, 900) }
  // Si la bandeja desaparece con el dedo puesto, la seña también acaba.
  useEffect(() => () => { clearTimeout(timer.current); if (holding.current) { holding.current = false; table.send({ type: 'sena-end' }) } }, [table])
  const press = (sena: SenaId) => (e: PointerEvent<HTMLButtonElement>) => { if (e.isPrimary && e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); start(sena) } }
  return (
    <div className="tray senas" onContextMenu={(e) => e.preventDefault()}>
      <p>{easy ? t.table.tapHint : t.table.holdHint}</p>
      {SENAS.map((s) => (
        <button
          key={s.id} data-sena={s.id} className={mine(s.id) ? 'mine-too' : ''} onPointerDown={press(s.id)} onPointerUp={end} onPointerCancel={end}
          onClick={(e) => { if (e.detail === 0 && !holding.current) tap(s.id) }}
          onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); start(s.id) } }}
          onKeyUp={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); end() } }} onBlur={end}
        ><strong>{t.senas[s.id]}</strong><small>{t.gestures[s.gestureId]}</small></button>
      ))}
    </div>
  )
}
