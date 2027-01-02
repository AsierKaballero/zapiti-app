import { describe, expect, it } from 'vitest'
import { BOASTS, LOCAL_SAYINGS, SAYINGS } from '../../content/sayings'
import { DECK } from '../../engine'
import { cardWithArticle, LOCALES } from '..'
import { es } from '../locales/es'
import { GLOSSARY } from './glossary'
import { lagarteiru, lagarteiruContent } from './lagarteiru'
import { manegu, maneguContent } from './manegu'
import { complete } from './partial'
import { valverdeiru, valverdeiruContent } from './valverdeiru'

/** Con qué se prueban las funciones, para pasar por el singular, el plural y los nombres que faltan. Nada de esto es una letra. */
const PROBES: readonly unknown[][] = [['·', '·', '·', '·'], ['', '', '', ''], [1, 1, 1, 1], [3, 3, 3, 3], [['·', '·']], [[]]]
function call(f: (...a: unknown[]) => unknown): string[] {
  const said = PROBES.flatMap((args) => { try { return [String(f(...args)).replaceAll('undefined', '')] } catch { return [] } })
  expect(said.length, f.toString()).toBeGreaterThan(0)
  return said
}

/** Todos los textos, también los que salen de una función. */
function texts(x: unknown): string[] {
  if (x === null) return []
  if (typeof x === 'string') return [x]
  if (typeof x === 'function') return call(x as (...a: unknown[]) => unknown)
  return Object.values(x as object).flatMap(texts)
}

describe.each([['M', manegu, maneguContent], ['V', valverdeiru, valverdeiruContent], ['L', lagarteiru, lagarteiruContent]] as const)('A Fala [%s]', (variety, messages, content) => {
  it('solo usa palabras documentadas en esa habla', () => {
    const words = [messages, content, DECK.map((id) => cardWithArticle(complete(es, messages), id))].flatMap(texts).flatMap((s) => s.toLowerCase().match(/\p{Ll}+/gu) ?? [])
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
  for (const { text, speech } of [...Object.values(SAYINGS), ...Object.values(BOASTS), ...Object.values(LOCAL_SAYINGS)]) {
    expect(LOCALES[speech].tag).toBe('fax')
    const variety = { lagarteiru: 'L', manegu: 'M', valverdeiru: 'V' }[speech]
    expect(text.toLowerCase().match(/\p{L}+/gu)!.filter((w) => !GLOSSARY[w]?.[1].includes(variety)), text).toEqual([])
  }
})
