import { useSyncExternalStore } from 'react'

/** Rutas en el hash: funcionan en GitHub Pages y sin conexión, sin configurar servidor. */
const read = () => window.location.hash.replace(/^#\/?/, '')
const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}

export function useRoute(): string[] {
  return useSyncExternalStore(subscribe, read).split('/').filter(Boolean)
}

export const href = (...parts: string[]) => `#/${parts.join('/')}`
export const go = (...parts: string[]) => { window.location.hash = href(...parts) }
