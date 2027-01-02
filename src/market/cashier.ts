import { progressFrom } from '../achievements/progress'
import type { Storage } from '../storage/storage'
import { collect, type Payment } from './purse'

/** Cobros que aún no se han enseñado. */
let news: readonly Payment[] = []
const listeners = new Set<() => void>()
const tell = (next: readonly Payment[]) => { news = next; listeners.forEach((l) => l()) }
export const payNews = { get: () => news, clear: () => { if (news.length) tell([]) }, subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } } }

/**
 * Cobra en cuanto se guarda algo que paga, venga de la pantalla que venga: ninguna tiene que saber de pirritas.
 * La primera vez paga también lo conseguido antes de que hubiera mercado.
 */
export function openCashier(storage: Storage): () => void {
  const settle = () => {
    const purse = storage.get('purse'), { purse: next, payments } = collect(purse, { progress: progressFrom((k) => storage.get(k)), ranking: storage.get('ranking') })
    if (!payments.length) return
    storage.set('purse', next); tell([...news, ...payments])
  }
  settle()
  return storage.subscribe(settle)
}
