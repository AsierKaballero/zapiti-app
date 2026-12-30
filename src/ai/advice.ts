import { createRandom, type CardId, type PlayerView } from '../engine'
import { decideAnswer, decideCard } from './decide'
import { winChance, type Knowledge } from './estimate'
import { SKILLS } from './skill'

/** Consejo como datos: la interfaz lo cuenta en el idioma del jugador. */
export type Advice = { chance: number } & ({ answer: 'quiero' | 'no-quiero' | 'subir' } | { card: CardId })

/** Consejo para principiantes a partir de lo que el jugador puede ver. */
export function advise(view: PlayerView): Advice | null {
  const random = createRandom(view.handNumber * 31 + view.cards.length)
  const k: Knowledge = { view, senas: [], rivalTrust: 0 }
  const chance = () => winChance(k, 400, random)
  if (view.legal.answer) return { answer: decideAnswer(k, SKILLS.maestro, random), chance: chance() }
  if (view.legal.play) return { card: decideCard(k, SKILLS.maestro, random), chance: chance() }
  return null
}
