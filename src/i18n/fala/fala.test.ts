import { describe, expect, it } from 'vitest'
import { BOASTS, SAYINGS } from '../../content/sayings'
import { LOCALES } from '..'
import { es } from '../locales/es'
import { GLOSSARY } from './glossary'
import { lagarteiru } from './lagarteiru'
import { manegu } from './manegu'
import { complete } from './partial'
import { valverdeiru } from './valverdeiru'

/** Todos los textos, con los huecos de las funciones vacíos. */
function texts(x: unknown): string[] {
  if (typeof x === 'string') return [x]
  if (typeof x === 'function') return [String((x as (...a: string[]) => string)('', '', ''))]
  return Object.values(x as object).flatMap(texts)
}

describe.each([['M', manegu], ['V', valverdeiru], ['L', lagarteiru]] as const)('A Fala [%s]', (variety, messages) => {
  it('solo usa palabras documentadas en esa habla', () => {
    const words = texts(messages).flatMap((s) => s.toLowerCase().match(/\p{L}+/gu) ?? [])
    expect(words.length).toBeGreaterThan(200)
    expect([...new Set(words)].filter((w) => !GLOSSARY[w]?.[1].includes(variety))).toEqual([])
  })

  it('lo que falta sale en castellano', () => {
    const t = complete(es, messages)
    expect(t.nav.play).toBe(messages.nav?.play)
    expect(t.table.tieBreak).toBe(es.table.tieBreak)
    expect(t.skills.aprendiz.name).toBe(es.skills.aprendiz.name)
    expect(t.skills.maestro.name).toBe('Maestru')
    expect(t.bets).toHaveLength(es.bets.length)
  })
})

it('las frases de los personajes y las tuyas solo usan palabras documentadas en su habla', () => {
  for (const { text, speech } of [...Object.values(SAYINGS), ...Object.values(BOASTS)]) {
    expect(LOCALES[speech].tag).toBe('fax')
    const variety = { lagarteiru: 'L', manegu: 'M', valverdeiru: 'V' }[speech]
    expect(text.toLowerCase().match(/\p{L}+/gu)!.filter((w) => !GLOSSARY[w]?.[1].includes(variety)), text).toEqual([])
  }
})
