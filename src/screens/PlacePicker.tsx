import { useState } from 'react'
import { isPlaceOpen, leagueOf, PLACES_BY_LEAGUE, placeOf, variantsOf, winsToOpen, type Access, type PlaceId, type Variant } from '../content/places'
import { useI18n } from '../i18n/useI18n'
import { Icon, Sheet } from '../ui/bits'

/** Fotos de `npm run escenarios`, una por variante. */
const PHOTOS = import.meta.glob<string>('../ui/escenarios/*.webp', { query: '?url', import: 'default', eager: true })
export const PlacePhoto = ({ of }: { of: Variant }) => <img src={PHOTOS[`../ui/escenarios/${of}.webp`]} alt="" width={480} height={270} loading="lazy" />

/** Dónde se juega la rápida: primero el sitio y después su variante. `null`: donde toque por la liga. */
export function PlacePicker({ value, onChange, byLeague, access }: { value: Variant | null; onChange: (v: Variant | null) => void; byLeague: Variant; access: Access }) {
  const { t } = useI18n()
  const [at, setAt] = useState<'sitios' | PlaceId | null>(null)
  const pick = (v: Variant | null) => { onChange(v); setAt(null) }
  return (
    <div className="where">
      <span id="where">{t.home.where}</span>
      <button className="place-now" aria-haspopup="dialog" aria-describedby="where" onClick={() => setAt('sitios')}>
        <PlacePhoto of={value ?? byLeague} /><span>{value ? t.places[value] : t.home.whereLeague(t.places[byLeague])}</span><Icon name="adelante" />
      </button>
      {at === 'sitios' && (
        <Sheet key={at} title={t.home.wherePick} onClose={() => setAt(null)}>
          <button className="place-now" aria-pressed={!value} onClick={() => pick(null)}><PlacePhoto of={byLeague} /><span>{t.home.whereLeague(t.places[byLeague])}</span>{!value && <Icon name="hecho" />}</button>
          <ul className="places">
            {PLACES_BY_LEAGUE.map((id) => {
              const open = isPlaceOpen(id, access), all = variantsOf(id)
              return (
                <li key={id}>
                  <button disabled={!open} aria-current={!!value && placeOf(value) === id} onClick={() => setAt(id)}>
                    <PlacePhoto of={id} /><strong>{t.placeNames[id]}</strong>
                    <small>{open ? t.home.whereOpen(all.filter((v) => !winsToOpen(v, access)).length, all.length) : <><Icon name="candado" />{t.notebook.locked(t.leagues[leagueOf(id)].name)}</>}</small>
                  </button>
                </li>
              )
            })}
          </ul>
        </Sheet>
      )}
      {at && at !== 'sitios' && (
        <Sheet key={at} title={t.placeNames[at]} onClose={() => setAt(null)} onBack={() => setAt('sitios')}>
          <ul className="places variants">
            {variantsOf(at).map((v) => {
              const left = winsToOpen(v, access)
              return (
                <li key={v}>
                  <button disabled={left > 0} aria-current={value === v} onClick={() => pick(v)}>
                    <PlacePhoto of={v} /><strong>{t.places[v]}</strong>
                    {left > 0 && <small><Icon name="candado" />{t.home.whereWins(left)}</small>}
                  </button>
                </li>
              )
            })}
          </ul>
        </Sheet>
      )}
    </div>
  )
}
