import { lazy, Suspense, useState } from 'react'
import { GARMENTS, type GarmentSlot, type Outfit } from '../content/wardrobe'
import { useI18n } from '../i18n/useI18n'
import type { Avatar } from '../profile/profile'
import { kindsIn, optionsOf, randomTraits, SWATCHES, TRAIT_TABS, withTrait, type TraitId, type TraitKind, type Traits, type TraitTab } from '../profile/traits'
import { useOutfit, useTraits } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { Sheet } from '../ui/bits'
import { MyPortrait } from '../ui/MyPortrait'
import { TraitSample } from '../ui/TraitSample'
import { Choices } from './Prizes'

/** La escena pesa: solo se descarga al abrir esta ventana. */
const Figura = lazy(() => import('../escena/Figura'))
const TABS = ['clothes', ...TRAIT_TABS] as const
/** De la ropa, qué parte del cuerpo se mira. */
export const FRAMING = { outfit: 'medio', hat: 'busto', shirt: 'medio', jacket: 'medio', trousers: 'entero', accessory: 'medio', jewel: 'busto' } as const satisfies Record<'outfit' | GarmentSlot, string>
const BARE: Outfit = {}
/** La figura se acerca a lo que se está cambiando, y va sin atuendo para que el sombrero no lo tape. */
const SHOT = { face: 'busto', eyes: 'rostro', mouth: 'rostro', hair: 'busto' } as const satisfies Record<TraitTab, string>

/** El personaje del jugador, a su gusto: la ropa que ha ganado y los rasgos que quiera. */
export function Look({ me, onClose }: { me: Avatar; onClose: () => void }) {
  const { t } = useI18n()
  const [{ table3d }] = useStored('settings'), [profile, set] = useStored('profile'), outfit = useOutfit(), traits = useTraits(me)
  // El personaje propio se abre por la cara, que es lo que se viene a crear.
  const [flat, setFlat] = useState(!table3d), [tab, setTab] = useState<(typeof TABS)[number]>(me.id === 'propio' ? 'face' : 'clothes')
  const [slot, setSlot] = useState<'outfit' | GarmentSlot>('outfit')
  /** Lo que había antes de pedir una cara al azar: se puede volver a ella hasta que se toque otro rasgo. */
  const [before, setBefore] = useState<Traits | null>(null)
  const wear = (next: Traits) => set({ ...profile, looks: { ...profile.looks, [me.id]: next } })
  const photo = <div className="figura flat"><MyPortrait who={me} /></div>
  return (
    <Sheet title={t.traits.title} onClose={onClose}>
      <div className="mirror">
        {flat ? photo : <><Suspense fallback={photo}><Figura id={me.id} ropa={tab === 'clothes' ? outfit : BARE} rasgos={traits} encuadre={tab === 'clothes' ? FRAMING[slot] : SHOT[tab]} label={t.profile.figure(me.name)} onFail={() => setFlat(true)} /></Suspense><small>{t.profile.turn}</small></>}
        <div className="tabs" role="tablist">{TABS.map((id) => <button key={id} role="tab" aria-selected={tab === id} onClick={(e) => { setTab(id); e.currentTarget.closest('dialog')?.scrollTo(0, 0) }}>{t.traits.tabs[id]}</button>)}</div>
      </div>
      {tab === 'clothes' ? <>
        <div className="kinds" role="group" aria-label={t.traits.tabs.clothes}>{(['outfit', ...GARMENTS] as const).map((s) => <button key={s} aria-pressed={slot === s} onClick={() => setSlot(s)}>{t.prizes.slots[s]}</button>)}</div>
        <p className="note">{slot === 'outfit' ? t.prizes.hints.outfit : t.profile.mix}</p><Choices slot={slot} />
      </> : <>
        <div className="row">
          <button className="btn small" onClick={() => { setBefore((b) => b ?? traits ?? {}); wear(randomTraits()) }}>{t.traits.random}</button>
          {before && <button className="btn small" onClick={() => { wear(before); setBefore(null) }}>{t.traits.undo}</button>}
        </div>
        {kindsIn(tab).map((kind) => <Options key={kind} kind={kind} me={me} traits={traits ?? {}} onChoose={(next) => { setBefore(null); wear(next) }} />)}
      </>}
    </Sheet>
  )
}

function Options<K extends TraitKind>({ kind, me, traits, onChoose }: { kind: K; me: Avatar; traits: Traits; onChoose: (next: Traits) => void }) {
  const { t } = useI18n()
  const on = traits[kind] ?? null, colors = SWATCHES[kind], names = t.traits.names[kind] as unknown as Record<TraitId<K>, string>
  const choose = (id: TraitId<K> | null) => onChoose(withTrait(traits, kind, id))
  return (
    <section className="traits">
      <h3>{t.traits.kinds[kind]}</h3>
      <div role="group" className={colors ? '' : 'samples'} aria-label={t.traits.kinds[kind]}>
        {/* El personaje propio no se parece a nadie: siempre tiene un rasgo elegido. */}
        {me.id !== 'propio' && <button className={colors ? '' : 'sample'} aria-pressed={on === null} onClick={() => choose(null)}>{t.traits.own(me.name)}</button>}
        {optionsOf(kind).map((id) => colors
          ? <button key={id} className="swatch" style={{ background: colors[id] }} aria-pressed={on === id} aria-label={names[id]} title={names[id]} onClick={() => choose(id)} />
          : <button key={id} className="sample" aria-pressed={on === id} onClick={() => choose(id)}><TraitSample kind={kind} id={id} /><span>{names[id]}</span></button>)}
      </div>
    </section>
  )
}
