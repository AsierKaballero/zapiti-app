import type { Storage } from '../storage/storage'
import { addFeats, FEAT_IDS, featsIn, type FeatState } from './feats'
import { deedsFrom, NO_DEEDS } from './milestones'
import { recordMarks } from './records'

/** Cede el turno entre partida y partida, para no congelar la pantalla. */
const breathe = () => new Promise((ok) => setTimeout(ok))

/**
 * Cuenta lo que ya se había hecho antes de que existiera un logro, con las partidas que
 * siguen guardadas. Se hace una vez por logro nuevo: después, todos quedan anotados.
 */
export async function catchUp(storage: Storage, pause: () => Promise<unknown> = breathe): Promise<void> {
  if (storage.get('deeds') === NO_DEEDS && storage.get('history').length) storage.set('deeds', deedsFrom(storage.get('history')))
  if (FEAT_IDS.every((id) => storage.get('feats')[id] !== undefined)) return
  let found: FeatState = {}, records = storage.get('records')
  for (const { rules, hands, won, abandoned } of storage.get('games')) {
    if (abandoned) continue
    await pause()
    // Un registro de otra versión puede no cuadrar con las reglas de ahora.
    try { found = addFeats(found, featsIn(rules, hands, 0, won)); records = recordMarks(records, rules, hands, 0) } catch { /* se salta */ }
  }
  // Mientras tanto puede haber acabado otra partida: manda la cuenta más alta.
  const now = storage.get('feats'), marks = storage.get('records')
  storage.set('feats', { ...now, ...Object.fromEntries(FEAT_IDS.map((id) => [id, Math.max(now[id] ?? 0, found[id] ?? 0)])) })
  storage.set('records', { ...marks, hand: Math.max(marks.hand, records.hand) })
}
