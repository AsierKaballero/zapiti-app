import { CHARACTERS, type CharacterId } from '../content/characters'
import { isUnlocked } from '../content/neighbours'
import { LEAGUES, tierOf, type LeagueId } from '../ranking/leagues'
import { nextStop } from '../tour/tour'
import { CLANS, membersOf } from '../clans/clans'
import type { AvatarId } from '../profile/profile'
import type { Traits } from '../profile/traits'
import { GARMENTS, type Outfit } from '../content/wardrobe'
import { storage } from '../storage/storage'

/** Atuendos y prendas del personaje del perfil. Se descargan al ponérselos. */
const CLOTHES = import.meta.glob<string>(['../escena/modelos/atuendo-*.bin', '../escena/modelos/prenda-*.bin'], { query: '?url', import: 'default', eager: true })
const wholeOf = (id: string) => CLOTHES[`../escena/modelos/atuendo-${id}.bin`]
const FILES = { ...import.meta.glob<string>('../escena/modelos/jugador-*.bin', { query: '?url', import: 'default', eager: true }), ...import.meta.glob<string>('../ui/retratos/*.webp', { query: '?url', import: 'default', eager: true }) }

/** Con quién se puede jugar ahora o al subir una liga. */
export function nearby(best: LeagueId): CharacterId[] {
  const next = LEAGUES[Math.min(LEAGUES.findIndex((l) => l.id === best) + 1, LEAGUES.length - 1)].id
  return CHARACTERS.flatMap(({ id }) => (isUnlocked(id, next) ? [id] : []))
}
/** Modelo y retratos de un personaje. */
export const filesOf = (id: CharacterId): string[] => Object.entries(FILES).flatMap(([path, url]) => (path.endsWith(`/jugador-${id}.bin`) || path.includes(`/${id}-`) ? [url] : []))

/** Distingue a un personaje con su ropa y sus rasgos. Cambia también si se rehacen sus modelos, porque sus ficheros llevan la huella del contenido. */
export const lookKey = (id: AvatarId, o: Outfit, traits: Traits | null): string =>
  [FILES[`../escena/modelos/jugador-${id}.bin`], o.outfit && wholeOf(o.outfit), ...GARMENTS.map((s) => o[s] && `${s}:${CLOTHES[`../escena/modelos/prenda-${s}-${o[s]}.bin`] ?? wholeOf(o[s])}`), traits && JSON.stringify(traits)].filter(Boolean).join(' ')

/**
 * Guarda para jugar sin conexión a los personajes que están cerca, por la liga o por la gira, en vez de
 * instalarlos todos: así la app no pesa más por cada familia nueva. Basta con
 * pedir sus ficheros, porque el service worker se queda con ellos (`vite.config.ts`).
 */
export async function keepCast(): Promise<void> {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
  if (connection?.saveData) return
  const { rating, best } = storage.get('ranking')
  const stop = nextStop(storage.get('tour')), hosts = CLANS.filter((c) => c.id === stop).flatMap(membersOf)
  for (const url of [...new Set([...nearby(tierOf({ rating, tier: best }).league), ...hosts])].flatMap(filesOf)) {
    if (!navigator.onLine) return
    if (await caches.match(url)) continue
    try { await (await fetch(url, { priority: 'low' })).arrayBuffer() } catch { return } // Sin conexión: se sigue la próxima vez.
  }
}
