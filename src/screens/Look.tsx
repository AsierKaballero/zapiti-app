import { lazy, Suspense, useState } from 'react'
import type { CharacterSpec } from '../content/characters'
import { useI18n } from '../i18n/useI18n'
import { COLORS, optionsOf, SKINS, TRAIT_KINDS, withTrait, type TraitId, type TraitKind } from '../profile/traits'
import { useOutfit, useTraits } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { Sheet } from '../ui/bits'
import { MyPortrait } from '../ui/MyPortrait'
import { Choices } from './Prizes'

/** La escena pesa: solo se descarga al abrir esta ventana. */
const Figura = lazy(() => import('../escena/Figura'))
const TABS = ['clothes', 'features'] as const
/** Los rasgos que se eligen por su color, en vez de por su nombre. */
const SWATCHES: Partial<Record<TraitKind, Record<string, string>>> = { skin: SKINS, color: COLORS }

/** El personaje del jugador, a su gusto: la ropa que ha ganado y los rasgos que quiera. */
export function Look({ me, onClose }: { me: CharacterSpec; onClose: () => void }) {
  const { t } = useI18n()
  const [{ table3d }] = useStored('settings'), outfit = useOutfit(), traits = useTraits(me)
  const [flat, setFlat] = useState(!table3d), [tab, setTab] = useState<(typeof TABS)[number]>('clothes')
  const photo = <div className="figura flat"><MyPortrait who={me} /></div>
  return (
    <Sheet title={t.traits.title} onClose={onClose}>
      <div className="mirror">{flat ? photo : <><Suspense fallback={photo}><Figura id={me.id} atuendo={outfit} rasgos={traits} label={t.profile.figure(me.name)} onFail={() => setFlat(true)} /></Suspense><small>{t.profile.turn}</small></>}</div>
      <div className="tabs" role="tablist">{TABS.map((id) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{t.traits.tabs[id]}</button>)}</div>
      {tab === 'clothes' ? <><p className="note">{t.prizes.hints.outfit}</p><Choices slot="outfit" /></> : TRAIT_KINDS.map((kind) => <Options key={kind} kind={kind} me={me} />)}
    </Sheet>
  )
}

function Options<K extends TraitKind>({ kind, me }: { kind: K; me: CharacterSpec }) {
  const { t } = useI18n()
  const [profile, set] = useStored('profile'), traits = useTraits(me)
  const on = traits?.[kind] ?? null, colors = SWATCHES[kind], names = t.traits.names[kind] as Record<TraitId<K>, string>
  const choose = (id: TraitId<K> | null) => set({ ...profile, looks: { ...profile.looks, [me.id]: withTrait(traits ?? {}, kind, id) } })
  return (
    <section className="traits">
      <h3>{t.traits.kinds[kind]}</h3>
      <div role="group" aria-label={t.traits.kinds[kind]}>
        <button aria-pressed={on === null} onClick={() => choose(null)}>{t.traits.own(me.name)}</button>
        {optionsOf(kind).map((id) => colors
          ? <button key={id} className="swatch" style={{ background: colors[id] }} aria-pressed={on === id} aria-label={names[id]} title={names[id]} onClick={() => choose(id)} />
          : <button key={id} aria-pressed={on === id} onClick={() => choose(id)}>{names[id]}</button>)}
      </div>
    </section>
  )
}
