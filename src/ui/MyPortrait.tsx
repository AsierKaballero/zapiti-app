import { useEffect } from 'react'
import { lookKey } from '../app/cast'
import { outfitKey } from '../content/wardrobe'
import type { Avatar } from '../profile/profile'
import { useOutfit, useTraits } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { Retrato } from './Retrato'

/** Lo que no se ha podido fotografiar, sin 3D o sin conexión: no se insiste hasta volver a abrir la app. */
const failed = new Set<string>()

/**
 * Foto de tu personaje con su ropa y sus rasgos. Con 53 vecinos y tantas prendas no caben fotos hechas de antemano: se hace una al cambiarse
 * y se guarda, así que la escena en 3D solo se descarga entonces. `undefined` mientras no la hay.
 */
function useShot(who: Avatar, where: 'portrait' | 'figure'): string | undefined {
  const outfit = useOutfit(), traits = useTraits(who), [saved, save] = useStored(where), plain = !outfitKey(outfit) && !traits
  // Del retrato con lo suyo ya hay foto hecha.
  const key = where === 'portrait' && plain ? null : lookKey(who.id, outfit, traits), ready = key !== null && saved?.of === key, tried = `${where} ${key}`
  useEffect(() => {
    if (!key || ready || failed.has(tried)) return
    let live = true
    // La espera evita una foto por cada cosa que se prueba de pasada.
    const id = setTimeout(async () => {
      try { const { retrata } = await import('../escena/retrato'), src = await retrata(who.id, outfit, null, traits, where === 'figure' ? 'entero' : 'busto'); if (live) save({ of: key, src }) } catch { failed.add(tried) }
    }, 500)
    return () => { live = false; clearTimeout(id) }
  }, [key, tried, ready, who.id, outfit, traits, where, save])
  return ready ? saved!.src : undefined
}

/** Tu personaje con lo que lleve puesto. Mientras se hace la foto se le ve con su ropa. */
export function MyPortrait({ who }: { who: Avatar }) { return <Retrato who={who} label="" src={useShot(who, 'portrait')} /> }

/** Lo mismo, de pies a cabeza. */
export function MyFigure({ who, label }: { who: Avatar; label: string }) {
  const src = useShot(who, 'figure')
  return src ? <img className="whole" src={src} width="320" height="352" alt={label} /> : <span className="whole" aria-hidden="true" />
}
