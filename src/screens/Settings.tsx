import { href } from '../app/router'
import { CANTOS, type CantosId } from '../content/cantos'
import { earnedFelts, feltFor, FELTS } from '../content/prizes'
import { LOCALE_IDS, LOCALES, type LocaleId } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { useStored } from '../storage/useStored'
import { Page, Segmented } from '../ui/bits'

/** Cuándo se compiló esta versión: sirve para saber si el móvil tiene la última. */
declare const __BUILT_AT__: string

const options = (fala: boolean) => LOCALE_IDS.filter((id) => (LOCALES[id].tag === 'fax') === fala).map((id) => <option key={id} value={id} lang={LOCALES[id].tag}>{LOCALES[id].label}</option>)

export function SettingsScreen() {
  const { t, notice, tag } = useI18n()
  const [s, set] = useStored('settings')
  const [daily] = useStored('daily')
  const yesNo = [{ value: 'si', label: t.settings.on }, { value: 'no', label: t.settings.off }] as const
  return (
    <Page title={t.settings.title} back={href()}>
      <div className="form">
        <label>{t.settings.language}
          <select value={s.language ?? ''} onChange={(e) => set({ ...s, language: (e.target.value || null) as LocaleId | null })}>
            <option value="">{t.settings.deviceLanguage}</option>
            {options(false)}
            <optgroup label="A Fala">{options(true)}</optgroup>
          </select>
        </label>
        {notice && <p className="note" lang="es">{notice}</p>}
        <label>{t.settings.name}<input value={s.name} maxLength={16} placeholder={t.common.you} onChange={(e) => set({ ...s, name: e.target.value })} onBlur={() => set({ ...s, name: s.name.trim() })} /></label>
        <Segmented label={t.settings.pace} value={s.pace} onChange={(pace) => set({ ...s, pace })} options={[{ value: 1.4, label: t.settings.calm }, { value: 1, label: t.settings.normal }, { value: 0.65, label: t.settings.fast }]} />
        <Segmented label={t.settings.table} value={s.table3d ? 'si' : 'no'} onChange={(v) => set({ ...s, table3d: v === 'si' })} options={[{ value: 'si', label: t.settings.in3d }, { value: 'no', label: t.settings.flat }]} />
        <Segmented label={t.settings.sound} value={s.sound ? 'si' : 'no'} onChange={(v) => set({ ...s, sound: v === 'si' })} options={yesNo} />
        {'vibrate' in navigator && <Segmented label={t.settings.vibration} value={s.vibration ? 'si' : 'no'} onChange={(v) => set({ ...s, vibration: v === 'si' })} options={yesNo} />}
        <fieldset className="felts"><legend>{t.settings.felt}</legend>
          <div>{earnedFelts(daily).map((id) => <button key={id} type="button" aria-pressed={feltFor(s.felt, daily) === id} onClick={() => set({ ...s, felt: id })}><i style={{ background: FELTS[id].color }} />{t.daily.felts[id]}</button>)}</div>
          <a href={href('reto')}>{t.settings.feltHint}</a>
        </fieldset>
        <Segmented label={t.settings.labels} value={s.senaLabels} onChange={(senaLabels) => set({ ...s, senaLabels })} options={[{ value: 'aprendiz', label: t.settings.beginner }, { value: 'siempre', label: t.settings.always }, { value: 'nunca', label: t.settings.never }]} />
        <Segmented label={t.settings.tips} value={s.tips} onChange={(tips) => set({ ...s, tips })} options={[{ value: 'aprendiz', label: t.settings.beginner }, { value: 'siempre', label: t.settings.always }, { value: 'nunca', label: t.settings.never }]} />
        <Segmented label={t.settings.cantos} value={s.cantos} onChange={(cantos) => set({ ...s, cantos })} options={(Object.keys(CANTOS) as CantosId[]).map((value) => ({ value, label: { comun: t.settings.cantosComun, acebo: t.settings.cantosAcebo }[value] }))} />
        <h2>{t.settings.house}</h2>
        <p>{t.settings.houseHint}</p>
        <Segmented label={t.settings.alVer} value={s.alVerStake} onChange={(alVerStake) => set({ ...s, alVerStake })} options={[{ value: 2, label: t.settings.chinos(2) }, { value: 1, label: t.settings.chinos(1) }]} />
        <Segmented label={t.settings.allTied} value={s.allTied} onChange={(allTied) => set({ ...s, allTied })} options={[{ value: 'mano', label: t.settings.manoWins }, { value: 'nadie', label: t.settings.nobody }]} />
        <p className="hint">Zápiti · {new Date(__BUILT_AT__).toLocaleString(tag, { dateStyle: 'medium', timeStyle: 'short' })}</p>
      </div>
    </Page>
  )
}
