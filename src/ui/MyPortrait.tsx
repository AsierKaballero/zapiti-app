import { useEffect } from 'react'
import { lookKey } from '../app/cast'
import type { CharacterSpec } from '../content/characters'
import { useOutfit, useTraits } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { Retrato } from './Retrato'

/** Lo que no se ha podido fotografiar, sin 3D o sin conexión: no se insiste hasta volver a abrir la app. */
const failed = new Set<string>()

/**
 * Tu personaje con su atuendo y sus rasgos. Con 53 vecinos y varios atuendos no caben fotos hechas de antemano: se hace una al cambiarse
 * y se guarda, así que la escena en 3D solo se descarga entonces. Mientras tanto se le ve con su ropa.
 */
export function MyPortrait({ who }: { who: CharacterSpec }) {
  const outfit = useOutfit(), traits = useTraits(who), [portrait, save] = useStored('portrait')
  const key = outfit || traits ? lookKey(who.id, outfit, traits) : null, ready = key !== null && portrait?.of === key
  useEffect(() => {
    if (!key || ready || failed.has(key)) return
    let live = true
    // La espera evita una foto por cada cosa que se prueba de pasada.
    const id = setTimeout(async () => {
      try { const { retrata } = await import('../escena/retrato'), src = await retrata(who.id, outfit, null, traits); if (live) save({ of: key, src }) } catch { failed.add(key) }
    }, 500)
    return () => { live = false; clearTimeout(id) }
  }, [key, ready, who.id, outfit, traits, save])
  return <Retrato who={who} label="" src={ready ? portrait!.src : undefined} />
}
