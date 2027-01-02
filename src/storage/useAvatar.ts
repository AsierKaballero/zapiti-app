import { useMemo } from 'react'
import { CHARACTERS, type CharacterSpec } from '../content/characters'
import { isUnlocked } from '../content/neighbours'
import { worn, type PrizeIds } from '../content/prizes'
import { cleanTraits, type Traits } from '../profile/traits'
import { useStored } from './useStored'
import { useOpenLeague, useUnlocked } from './useUnlocked'

/** El personaje que representa al jugador, si lo ha elegido y lo tiene abierto. */
export function useAvatar(): CharacterSpec | undefined {
  const [{ avatar }] = useStored('profile'), league = useOpenLeague(), { dossier } = useUnlocked()
  return CHARACTERS.find((c) => c.id === avatar && isUnlocked(c.id, league, dossier))
}
/** El atuendo que lleva puesto, o `null` si va con su ropa. */
export function useOutfit(): Exclude<PrizeIds['outfit'], 'propio'> | null {
  const [{ outfit }] = useStored('settings'), on = worn('outfit', outfit, useUnlocked())
  return on === 'propio' ? null : on
}
/** Los rasgos que se le han cambiado a un personaje, o `null` si está como siempre. */
export function useTraits(who: CharacterSpec): Traits | null {
  const [{ looks }] = useStored('profile'), own = looks[who.id]
  return useMemo(() => cleanTraits(own), [own])
}
