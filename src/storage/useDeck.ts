import { useMemo } from 'react'
import { giftsOf } from '../clans/clans'
import { worn } from '../content/prizes'
import type { CardId } from '../engine'
import { useStored } from './useStored'
import { useUnlocked } from './useUnlocked'

const NONE: readonly CardId[] = []
/** Cartas que se ven con la baraja de la Sierra: las ganadas, si se ha elegido en Premios. */
export function useSierraCards(): readonly CardId[] {
  const progress = useUnlocked(), [{ deck }] = useStored('settings')
  return useMemo(() => (worn('deck', deck, progress) === 'sierra' ? giftsOf(progress.dossier).flatMap((g) => g.cards ?? []) : NONE), [progress, deck])
}
