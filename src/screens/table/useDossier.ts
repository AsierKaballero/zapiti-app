import { useEffect, useRef, useState } from 'react'
import { learned, recordTell } from '../../achievements/dossier'
import type { CharacterSpec } from '../../content/characters'
import { isUnlocked } from '../../content/neighbours'
import { styleOf } from '../../content/styles'
import { tierOf } from '../../ranking/leagues'
import { storage } from '../../storage/storage'
import { useStored } from '../../storage/useStored'
import type { TableSnapshot } from '../../table'
import type { Story } from './useStory'

/**
 * Apunta en la ficha de cada personaje los gestos que le ves y las frases que se le escapan, una vez por mano, y cuenta lo
 * averiguado desde que empezó. Con `anyone`, también la de quien aún no ha llegado a tu liga. Con `on` en falso, como al repetir una jugada, no apunta nada.
 */
export function useDossier({ view, watched, bubbles }: TableSnapshot, story: Story | null, cast: readonly CharacterSpec[], on: boolean, anyone = false) {
  const [dossier] = useStored('dossier')
  const [start, setStart] = useState({ hand: view.handNumber, dossier })
  if (on && start.hand !== view.handNumber) setStart({ hand: view.handNumber, dossier })
  const noted = useRef(new Set<string>())
  const note = (seat: number, how: 'tells' | 'said' = 'tells') => {
    const { id } = cast[seat - 1], key = `${view.handNumber}|${seat}|${how}`, { rating, best } = storage.get('ranking')
    if (!on || noted.current.has(key) || !(anyone || isUnlocked(id, tierOf({ rating, tier: best }).league, storage.get('dossier')))) return
    noted.current.add(key)
    storage.set('dossier', recordTell(storage.get('dossier'), id, how))
  }
  const seen = watched?.tell ? watched.seat : null
  const said = bubbles.find((b) => 'speech' in b && b.speech === 'delata')?.seat ?? null
  // Si la mano acaba contando su farol, también se aprende de ahí.
  const told = story?.moment?.kind === 'farol' && styleOf(cast[story.moment.seat - 1]).shows === 'farol' ? story.moment.seat : null
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (seen) note(seen); if (told) note(told); if (said) note(said, 'said') }, [seen, told, said])
  return { dossier, news: learned(start.dossier, dossier, cast.map((c) => c.id)) }
}
