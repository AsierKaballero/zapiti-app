import { expect, it } from 'vitest'
import { decide, SKILLS, winChance, withStyle } from '../ai'
import { createGame, createRandom, viewFor } from '../engine'
import { clanOf } from '../clans/clans'
import { CHARACTERS } from './characters'
import { STYLES, type CharacterStyle } from './styles'

/** Apuestas y faroles al salir, con las mismas manos para todos. */
function opening({ play }: CharacterStyle) {
  const skill = withStyle(SKILLS.parroquiano, play)
  let bets = 0, bluffs = 0
  for (let seed = 0; seed < 250; seed++) {
    const state = createGame({ seed, rules: { players: 4 } })
    if (state.phase !== 'jugar') continue
    const view = viewFor(state, state.hand.turn)
    const known = { view, senas: [], rivalTrust: skill.rivalTrust, betRead: skill.betRead }
    if (decide(known, skill, createRandom(seed), null).type !== 'bet') continue
    bets++
    if (winChance(known, 80, createRandom(seed)) < 0.45) bluffs++
  }
  return { bets, bluffs }
}

it('cada personaje tiene su estilo y un gesto que solo comparte con su familia', () => {
  expect(Object.keys(STYLES).toSorted()).toEqual(CHARACTERS.map((c) => c.id).toSorted())
  for (const a of CHARACTERS) for (const b of CHARACTERS) if (a !== b && STYLES[a.id].tell === STYLES[b.id].tell) { expect(clanOf(a.id), `${a.id} y ${b.id}`).toBeDefined(); expect(clanOf(a.id)).toBe(clanOf(b.id)) }
})

it('la prudente apuesta menos que el lanzado, y el farolero va más de farol', () => {
  const [safe, bold, bluffer] = [STYLES.bernabe, STYLES.nico, STYLES.casilda].map(opening)
  expect(bold.bets).toBeGreaterThan(safe.bets * 1.5)
  expect(bluffer.bluffs).toBeGreaterThan(safe.bluffs * 2)
})
