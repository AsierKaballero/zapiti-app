import { describe, expect, it } from 'vitest'
import { createRandom, strength } from '../engine'
import { LOCALE_IDS, LOCALES } from '../i18n'
import { buildSteps } from '../learn/generators'

const CASES = LOCALE_IDS.flatMap((id) => LOCALES[id].lessons.map((l) => [id, l.id, l] as const))

describe('lecciones', () => {
  it.each(CASES)('%s: %s tiene respuestas correctas', (id, _, lesson) => {
    for (let seed = 0; seed < 50; seed++) {
      for (const s of buildSteps(LOCALES[id].t, lesson, createRandom(seed))) {
        if (s.kind === 'choice') {
          expect(s.options[s.answer]).toBeDefined()
          expect(new Set(s.options).size).toBe(s.options.length)
        }
        if (s.kind === 'card') {
          const top = Math.max(...s.options.map(strength))
          const best = s.options.filter((c) => strength(c) === top)
          expect(s.answer).toBe(best.length > 1 ? null : best[0])
        }
        if (s.kind === 'order') expect(new Set(s.cards.map(strength)).size).toBe(s.cards.length)
      }
    }
  })
})
