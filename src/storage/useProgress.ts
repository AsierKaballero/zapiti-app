import { useMemo } from 'react'
import type { Progress } from '../achievements/progress'
import { useStored } from './useStored'

/** Avance del jugador, al día. */
export function useProgress(): Progress {
  const [feats] = useStored('feats'), [lessons] = useStored('lessons'), [quiz] = useStored('quiz'), [deeds] = useStored('deeds'), [daily] = useStored('daily'), [dossier] = useStored('dossier')
  return useMemo(() => ({ feats, lessons, quiz, deeds, daily, dossier }), [feats, lessons, quiz, deeds, daily, dossier])
}
