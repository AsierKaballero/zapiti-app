import type { Lesson, LessonItem } from '../learn/types'
import { LESSONS } from '../content/lessons'
import { RULES, type RuleSection } from '../content/rules'
import { parseCard, type CardId } from '../engine'
import { en as enContent } from './content/en'
import { fr as frContent } from './content/fr'
import { pt as ptContent } from './content/pt'
import type { ContentText, LessonText } from './content/types'
import { lagarteiru, lagarteiruContent } from './fala/lagarteiru'
import { manegu, maneguContent } from './fala/manegu'
import { complete, type PartialMessages } from './fala/partial'
import { valverdeiru, valverdeiruContent } from './fala/valverdeiru'
import { en } from './locales/en'
import { es, type Messages } from './locales/es'
import { fr } from './locales/fr'
import { pt } from './locales/pt'
import type { Tier } from '../ranking/leagues'

export type { Messages } from './locales/es'

export interface Locale {
  /** Nombre del idioma en su propio idioma. */
  label: string
  /** Etiqueta BCP 47, para el atributo `lang`. */
  tag: string
  /** Idioma de las fechas: los navegadores no conocen A Fala. */
  dates: string
  /** Une nombres: «Nico y Zacarías». */
  list: (items: readonly string[]) => string
  /** Aviso que se enseña al elegir un idioma a medio traducir. */
  notice?: string
  t: Messages
  lessons: readonly Lesson[]
  rules: readonly RuleSection[]
}

/** Une la estructura de una lección con su texto traducido. */
function translate(lesson: Lesson, text: LessonText | undefined): Lesson {
  if (!text) return lesson
  const items = lesson.items.map((item, i): LessonItem => {
    const own = text.items[i]
    return own && 'kind' in item ? ({ ...item, ...own } as LessonItem) : item
  })
  return { ...lesson, title: text.title, summary: text.summary, items }
}

const lister = (tag: string) => { const f = new Intl.ListFormat(tag); return (items: readonly string[]) => f.format(items) }

const locale = (label: string, tag: string, t: Messages, content?: ContentText): Locale => ({
  label, tag, dates: tag, list: lister(tag), t,
  lessons: content ? LESSONS.map((l) => translate(l, content.lessons[l.id])) : LESSONS,
  rules: content ? RULES.map((r) => ({ ...r, ...content.rules[r.id] })) : RULES,
})

const FALA_NOTICE = 'Traducción en marcha: las palabras salen del Diccionariu de A Fala de Miroslav Valeš, y hablantes revisarán las frases más adelante. Lo que no está documentado sigue en castellano, igual que las historias, las leyendas y lo que se cuenta de cada personaje.'
/** A Fala es una lengua (código ISO 639-3 `fax`) con tres variedades. */
const fala = (label: string, own: PartialMessages, content: ContentText): Locale => ({ ...locale(label, 'fax', complete(es, own), content), dates: 'es-ES', list: lister('es-ES'), notice: FALA_NOTICE })

export const LOCALES = {
  es: locale('Español', 'es-ES', es),
  en: locale('English', 'en-GB', en, enContent),
  pt: locale('Português', 'pt-PT', pt, ptContent),
  fr: locale('Français', 'fr-FR', fr, frContent),
  manegu: fala('Mañegu (San Martín de Trevejo)', manegu, maneguContent),
  valverdeiru: fala('Valverdeiru (Valverde del Fresno)', valverdeiru, valverdeiruContent),
  lagarteiru: fala('Lagarteiru (Eljas)', lagarteiru, lagarteiruContent),
} satisfies Record<string, Locale>
export type LocaleId = keyof typeof LOCALES
export const LOCALE_IDS = Object.keys(LOCALES) as LocaleId[]

/** Idiomas de la península sin traducción propia: mejor en castellano que en inglés. */
const SPANISH_FALLBACK = ['ca', 'eu', 'gl', 'ast', 'an', 'ext']

/** Primer idioma del dispositivo que tengamos. */
export function detectLocale(languages: readonly string[]): LocaleId {
  for (const language of languages) {
    const base = language.toLowerCase().split('-')[0]
    if (Object.hasOwn(LOCALES, base)) return base as LocaleId
    if (SPANISH_FALLBACK.includes(base)) return 'es'
  }
  return languages.length ? 'en' : 'es'
}

/** Idioma elegido en Ajustes o, si no hay ninguno, el del dispositivo. */
export const resolveLocale = (chosen: string | null, languages: readonly string[]): LocaleId =>
  chosen !== null && Object.hasOwn(LOCALES, chosen) ? (chosen as LocaleId) : detectLocale(languages)

export function cardName(t: Messages, id: CardId): string {
  const { rank, suit } = parseCard(id)
  return t.card(rank, suit)
}

export function cardWithArticle(t: Messages, id: CardId): string {
  const { rank, suit } = parseCard(id)
  return t.cardWithArticle(rank, suit)
}

const ROMAN = ['', 'I', 'II', 'III']

export function tierName(t: Messages, { league, division }: Tier): string {
  const { name } = t.leagues[league]
  return division ? `${name} ${ROMAN[division]}` : name
}
