import { useMemo } from 'react'
import { giftsOf, type Gift } from '../clans/clans'
import { useStored } from './useStored'
import { useUnlocked } from './useUnlocked'

/** Regalos de las familias que están a la vista: los ganados, menos los que se han guardado. */
export function useGifts(): readonly Gift[] {
  const { dossier } = useUnlocked(), [{ putAway }] = useStored('settings')
  return useMemo(() => giftsOf(dossier).filter((g) => !putAway.includes(g.id)), [dossier, putAway])
}
