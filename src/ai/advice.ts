import { cardWithArticle, createRandom, type PlayerView } from '../engine'
import { decideAnswer, decideCard } from './decide'
import { winChance, type Knowledge } from './estimate'
import { SKILLS } from './skill'

const ANSWERS = { quiero: 'Yo querría.', 'no-quiero': 'Yo no querría.', subir: 'Yo subiría.' } as const

/** Consejo para principiantes a partir de lo que el jugador puede ver. */
export function advise(view: PlayerView): string | null {
  const random = createRandom(view.handNumber * 31 + view.cards.length)
  const k: Knowledge = { view, senas: [], rivalTrust: 0 }
  const chance = () => `Sin contar las señas, ganáis esta mano unas ${Math.round(winChance(k, 400, random) * 10)} de cada 10 veces.`
  if (view.legal.answer) return `${ANSWERS[decideAnswer(k, SKILLS.maestro, random)]} ${chance()}`
  if (view.legal.play) return `Yo tiraría ${cardWithArticle(decideCard(k, SKILLS.maestro, random))}. ${chance()}`
  return null
}
