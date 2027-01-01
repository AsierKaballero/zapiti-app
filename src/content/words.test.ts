import { expect, it } from 'vitest'
import { GLOSSARY } from '../i18n/fala/glossary'
import { learnWord, missing, questionOf, VARIETIES, WORD_IDS, WORDS } from './words'

it('cada pregunta tiene tres significados distintos y uno es el bueno', () => {
  for (const id of WORD_IDS) for (let turn = 0; turn < 40; turn++) {
    const { options, variety } = questionOf(id, turn)
    expect(new Set(options).size).toBe(3)
    expect(options).toContain(id)
    expect(WORDS[id][variety]).toBeTruthy()
  }
})

it('la respuesta no está siempre en el mismo sitio', () => {
  expect(new Set(WORD_IDS.map((id, i) => questionOf(id, i).options.indexOf(id))).size).toBe(3)
})

it('una palabra se apunta una sola vez', () => {
  const known = learnWord(learnWord([], 'vino'), 'vino')
  expect(known).toEqual(['vino'])
  expect(missing(known)).toHaveLength(WORD_IDS.length - 1)
})

it('las que también usa la app coinciden con su glosario', () => {
  const letter = { manegu: 'M', valverdeiru: 'V', lagarteiru: 'L' }
  for (const id of WORD_IDS) for (const v of VARIETIES) { const entry = GLOSSARY[WORDS[id][v]]; if (entry) expect(entry[1], `${id} ${v}`).toContain(letter[v]) }
})
