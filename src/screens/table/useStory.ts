import { useEffect, useState } from 'react'
import type { RuleSet } from '../../engine'
import { calloutsOf, tellingCallout, type Callout } from '../../history/callouts'
import { replayHand, type HandLog, type Step } from '../../history/log'
import { explainPartner, keyMoment, replayPoint, whoSaw, type Explanation, type Moment } from '../../history/moment'

/** Lo que se cuenta de una mano al acabarla. */
export interface Story { log: HandLog; steps: readonly Step[]; moment: Moment | null; retryAt: number | null; partner: Explanation | null; saw: readonly number[] | null; callout: Callout | null }

/** Se calcula un instante después de acabar la mano, para que el resultado salga sin esperas. */
export function useStory(rules: RuleSet, log: HandLog | null): Story | null {
  const [story, setStory] = useState<Story | null>(null)
  useEffect(() => {
    if (!log) return
    const timer = setTimeout(() => {
      try {
        const steps = replayHand(rules, log)
        const moment = keyMoment(steps, 0)
        setStory({ log, steps, moment, retryAt: moment && replayPoint(steps, moment, 0), partner: explainPartner(steps, 0), saw: whoSaw(steps, 0), callout: tellingCallout(calloutsOf(log, 0)) })
      } catch { /* mano reanudada sin registro completo: no hay nada que contar */ }
    }, 30)
    return () => clearTimeout(timer)
  }, [rules, log])
  return story && story.log === log ? story : null
}
