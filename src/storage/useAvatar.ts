import { useMemo } from 'react'
import { CHARACTERS } from '../content/characters'
import { isUnlocked } from '../content/neighbours'
import { worn, type PrizeIds } from '../content/prizes'
import type { Avatar } from '../profile/profile'
import { traitsOf, type Traits } from '../profile/traits'
import { useI18n } from '../i18n/useI18n'
import { useStored } from './useStored'
import { useOpenLeague, useUnlocked } from './useUnlocked'

/** Quien representa al jugador: su propio personaje o un vecino, si lo tiene abierto. */
export function useAvatar(): Avatar | undefined {
  const [{ avatar }] = useStored('profile'), own = useOwn(), league = useOpenLeague(), { dossier } = useUnlocked()
  return avatar === 'propio' ? own : CHARACTERS.find((c) => c.id === avatar && isUnlocked(c.id, league, dossier))
}
/** El personaje creado por el jugador: se llama como él. */
export function useOwn(): Avatar {
  const { t } = useI18n(), [{ name }] = useStored('settings'), own = name || t.common.you
  return useMemo(() => ({ id: 'propio', name: own }), [own])
}
/** El atuendo que lleva puesto, o `null` si va con su ropa. */
export function useOutfit(): Exclude<PrizeIds['outfit'], 'propio'> | null {
  const [{ outfit }] = useStored('settings'), on = worn('outfit', outfit, useUnlocked())
  return on === 'propio' ? null : on
}
/** Los rasgos que se le han cambiado a un personaje, o `null` si está como siempre. */
export function useTraits({ id }: Avatar): Traits | null {
  const [{ looks }] = useStored('profile')
  return useMemo(() => traitsOf(id, looks), [id, looks])
}
