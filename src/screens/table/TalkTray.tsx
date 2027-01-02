import { useState } from 'react'
import type { Phrase, SeenSena } from '../../ai'
import type { CharacterSpec } from '../../content/characters'
import { usable } from '../../content/expressions'
import { useI18n } from '../../i18n/useI18n'
import { useUnlocked } from '../../storage/useUnlocked'
import { isTreat, type ExpressionKind, type TableClient, type TableSnapshot } from '../../table'
import { TreatArt } from '../../ui/TreatArt'
import { expressionMeaning, expressionName, tellOf } from './voice'

const PHRASES: readonly Phrase[] = ['ven-a-mi', 'voy-a-ti', 'mata']
const TABS: readonly ('mate' | ExpressionKind)[] = ['mate', 'frase', 'gesto', 'convite']

/** Lo que se puede decir: consignas para tu compañero, que cuentan para el juego, y expresiones, que no. */
export function TalkTray({ snap, table, partner, names, onDone }: { snap: TableSnapshot; table: TableClient; partner: CharacterSpec; names: readonly string[]; onDone: () => void }) {
  const { t } = useI18n()
  const [tab, setTab] = useState<(typeof TABS)[number]>('mate')
  return (
    <div className="tray talk">
      <div className="talk-tabs" role="group" aria-label={t.table.talk}>{TABS.map((id) => <button key={id} aria-pressed={id === tab} onClick={() => setTab(id)}>{t.expressions.tabs[id]}</button>)}</div>
      {tab === 'mate' ? <Orders {...{ snap, table, partner, names, onDone }} /> : <Express kind={tab} {...{ snap, table, partner, names, onDone }} />}
    </div>
  )
}

interface Props { snap: TableSnapshot; table: TableClient; partner: CharacterSpec; names: readonly string[]; onDone: () => void }

function Orders({ snap, table, partner, names, onDone }: Props) {
  const { t } = useI18n()
  const hints: Record<Phrase, string> = { 'ven-a-mi': t.table.venHint, 'voy-a-ti': t.table.voyHint, mata: t.table.mataHint }
  const tell = (about: SeenSena) => { table.send({ type: 'aviso', about }); onDone() }
  return (
    <>
      {snap.tellable.map((s) => <button key={`${s.from}${s.sena}`} className="tell" onClick={() => tell(s)}><strong>{tellOf(t, s, names)}</strong><small>{t.table.tellHint(partner.name)}</small></button>)}
      <button onClick={() => { table.send({ type: 'ask-sena' }); onDone() }}><strong>{t.table.askSena}</strong><small>{t.table.askSenaHint(partner.name)}</small></button>
      {PHRASES.map((p) => <button key={p} onClick={() => { table.send({ type: 'say', phrase: p }); onDone() }}><strong>{t.speech[p]}</strong><small>{hints[p]}</small></button>)}
    </>
  )
}

/** Solo salen las que ya tienes; las demás y cómo se ganan están en Premios. */
function Express({ kind, snap, table, partner, names, onDone }: Props & { kind: ExpressionKind }) {
  const { t } = useI18n()
  const progress = useUnlocked()
  const to = snap.gaze !== null ? names[snap.gaze] : kind === 'convite' ? partner.name : null
  return (
    <>
      <p>{to === null ? t.expressions.toAll : t.expressions.to(to)}</p>
      {usable(kind, progress).map((id) => <button key={id} disabled={!snap.canExpress} onClick={() => { table.send({ type: 'express', id }); onDone() }}>{isTreat(id) && <TreatArt item={id} />}<strong>{expressionName(t, id)}</strong>{expressionMeaning(t, id) && <small>{expressionMeaning(t, id)}</small>}</button>)}
    </>
  )
}
