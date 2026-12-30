import { useState } from 'react'
import { CHARACTERS } from '../content/characters'
import { SENAS } from '../engine'
import { useI18n } from '../i18n/useI18n'
import { Page, Rich } from '../ui/bits'
import { Coins } from '../ui/Coins'
import { Portrait } from '../ui/Portrait'
import { Hierarchy, VisualView } from '../ui/Visuals'

const TABS = [['reglas', 'rules'], ['cartas', 'cards'], ['senas', 'senas'], ['arrayar', 'arrayar']] as const

/** Consulta rápida, pensada para tenerla al lado en una partida de verdad. */
export function Reference({ embedded = false }: { embedded?: boolean }) {
  const { t, rules } = useI18n()
  const [tab, setTab] = useState<(typeof TABS)[number][0]>(embedded ? 'cartas' : 'reglas')
  const body = (
    <>
      <div className="tabs" role="tablist">{TABS.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{t.reference[label]}</button>)}</div>
      {tab === 'reglas' && <div className="rules">{rules.map((r) => <section key={r.id}><h2>{r.title}</h2>{r.body.map((p) => <p key={p}><Rich>{p}</Rich></p>)}{r.visual && <VisualView visual={r.visual} />}{r.note && <p className="note">{r.note}</p>}</section>)}
        <p className="sources">{t.reference.sources}: <a href="https://zapiti.es/reglas-del-zapiti/" target="_blank" rel="noreferrer">{t.reference.association}</a>, <a href="https://es.wikipedia.org/wiki/Zapiti" target="_blank" rel="noreferrer">Wikipedia</a>.</p></div>}
      {tab === 'cartas' && <Hierarchy />}
      {tab === 'senas' && <ul className="sena-grid">{SENAS.map((s, i) => <li key={s.id}><Portrait who={CHARACTERS[i % 2 ? 1 : 0]} gesture={s.gestureId} glance="frente" label={t.gestures[s.gestureId]} /><strong>{t.senas[s.id]}</strong><small>{t.gestures[s.gestureId]}</small></li>)}</ul>}
      {tab === 'arrayar' && <><p>{t.reference.arrayarHint}</p><ul className="coin-grid">{Array.from({ length: 15 }, (_, i) => <li key={i}><Coins points={i + 1} /><b>{i + 1}</b></li>)}</ul></>}
    </>
  )
  return embedded ? body : <Page title={t.reference.title}>{body}</Page>
}
