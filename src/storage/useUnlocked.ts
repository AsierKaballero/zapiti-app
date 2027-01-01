import { useMemo } from 'react'
import { withEverything } from '../achievements/everything'
import type { Progress } from '../achievements/progress'
import { isTesting } from '../app/testing'
import { LEAGUES, tierOf, type LeagueId } from '../ranking/leagues'
import { useProgress } from './useProgress'
import { useStored } from './useStored'

/**
 * Lo que el jugador tiene abierto: premios, fichas, regalos y vecinos. En modo de prueba, todo. Para enseñar o apuntar
 * lo conseguido de verdad está `useProgress`.
 */
export function useUnlocked(): Progress {
  const progress = useProgress(), testing = isTesting(useStored('settings')[0])
  return useMemo(() => (testing ? withEverything(progress) : progress), [progress, testing])
}
/** La liga más alta que se da por alcanzada. */
export function useOpenLeague(): LeagueId {
  const [{ rating, best }] = useStored('ranking'), testing = isTesting(useStored('settings')[0])
  return testing ? LEAGUES.at(-1)!.id : tierOf({ rating, tier: best }).league
}
