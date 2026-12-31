import { createRandom, type CardId, type PlayerView } from '../engine'
import { decideAnswer, decideCard } from './decide'
import { winChance, type Knowledge, type SeenSena } from './estimate'
import { SKILLS } from './skill'

/** Consejo como datos: la interfaz lo cuenta en el idioma del jugador. */
export type Advice = { chance: number } & ({ answer: 'quiero' | 'no-quiero' | 'subir' } | { card: CardId })

/** Aconseja como un maestro que no va de farol. */
const ADVISER = { ...SKILLS.maestro, bluff: 0 }

/** Consejo para principiantes: solo con lo que el jugador puede ver y las señas que ha visto. */
export function advise(view: PlayerView, senas: readonly SeenSena[] = []): Advice | null {
  const random = createRandom(view.handNumber * 31 + view.cards.length)
  const k: Knowledge = { view, senas, rivalTrust: SKILLS.maestro.rivalTrust }
  const chance = () => winChance(k, 400, random)
  if (view.legal.answer) return { answer: decideAnswer(k, ADVISER, random), chance: chance() }
  if (view.legal.play) return { card: decideCard(k, ADVISER, random), chance: chance() }
  return null
}
