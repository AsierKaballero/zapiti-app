import { href } from '../app/router'
import { CANTOS, type CantosId } from '../content/cantos'
import { useStored } from '../storage/useStored'
import { Page, Segmented } from '../ui/bits'

export function SettingsScreen() {
  const [s, set] = useStored('settings')
  return (
    <Page title="Ajustes" back={href()}>
      <div className="form">
        <label>Tu nombre<input value={s.name} maxLength={16} onChange={(e) => set({ ...s, name: e.target.value })} onBlur={() => { if (!s.name.trim()) set({ ...s, name: 'Tú' }) }} /></label>
        <Segmented label="Ritmo de la mesa" value={s.pace} onChange={(pace) => set({ ...s, pace })} options={[{ value: 1.4, label: 'Tranquilo' }, { value: 1, label: 'Normal' }, { value: 0.65, label: 'Rápido' }]} />
        <Segmented label="Explicar las señas que ves" value={s.senaLabels} onChange={(senaLabels) => set({ ...s, senaLabels })} options={[{ value: 'aprendiz', label: 'Con Aprendiz' }, { value: 'siempre', label: 'Siempre' }, { value: 'nunca', label: 'Nunca' }]} />
        <Segmented label="Botón de consejo" value={s.tips} onChange={(tips) => set({ ...s, tips })} options={[{ value: 'aprendiz', label: 'Con Aprendiz' }, { value: 'siempre', label: 'Siempre' }, { value: 'nunca', label: 'Nunca' }]} />
        <Segmented label="Cantos en la mesa" value={s.cantos} onChange={(cantos) => set({ ...s, cantos })} options={(Object.keys(CANTOS) as CantosId[]).map((value) => ({ value, label: CANTOS[value].label }))} />
        <h2>Reglas de la casa</h2>
        <p>Cambian de un sitio a otro. Se aplican a las partidas nuevas.</p>
        <Segmented label="Jugar al ver vale" value={s.alVerStake} onChange={(alVerStake) => set({ ...s, alVerStake })} options={[{ value: 2, label: '2 chinos' }, { value: 1, label: '1 chino' }]} />
        <Segmented label="Si empatan las tres rondas" value={s.allTied} onChange={(allTied) => set({ ...s, allTied })} options={[{ value: 'mano', label: 'Gana la mano' }, { value: 'nadie', label: 'No suma nadie' }]} />
      </div>
    </Page>
  )
}
