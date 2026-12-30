import { describe, expect, it } from 'vitest'
import { LESSONS } from '../content/lessons'
import { RULES } from '../content/rules'
import { detectLocale, resolveLocale } from '.'
import { en } from './content/en'
import { fr } from './content/fr'
import { pt } from './content/pt'

describe.each([['en', en], ['pt', pt], ['fr', fr]] as const)('contenido en %s', (_, content) => {
  it('traduce cada lección paso a paso', () => {
    expect(Object.keys(content.lessons)).toEqual(LESSONS.map((l) => l.id))
    for (const lesson of LESSONS) {
      const { items } = content.lessons[lesson.id]
      expect(items).toHaveLength(lesson.items.length)
      lesson.items.forEach((item, i) => {
        const text = items[i]
        const where = `${lesson.id}, paso ${i + 1}`
        if ('generate' in item) { expect(text, where).toBeNull(); return }
        if (item.kind === 'info') { expect(text, where).toHaveProperty('body.length', item.body.length); return }
        expect(text, where).toHaveProperty('question')
        if (item.kind === 'choice') expect(text, where).toHaveProperty('options.length', item.options.length)
      })
    }
  })

  it('traduce todas las reglas, con sus notas', () => {
    expect(Object.keys(content.rules)).toEqual(RULES.map((r) => r.id))
    for (const r of RULES) {
      expect(content.rules[r.id].body, r.id).toHaveLength(r.body.length)
      expect(!!content.rules[r.id].note, r.id).toBe(!!r.note)
    }
  })
})

describe('idioma', () => {
  it('toma el primero del dispositivo que esté disponible', () => {
    expect(detectLocale(['de-DE', 'pt-BR', 'en'])).toBe('pt')
    expect(detectLocale(['gl-ES', 'en'])).toBe('es')
    expect(detectLocale(['de-DE'])).toBe('en')
    expect(detectLocale([])).toBe('es')
  })

  it('respeta el elegido e ignora uno que ya no exista', () => {
    expect(resolveLocale('fr', ['es-ES'])).toBe('fr')
    expect(resolveLocale('xx', ['es-ES'])).toBe('es')
  })
})
