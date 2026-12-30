import { useStored } from '../storage/useStored'
import { LOCALES, resolveLocale, type Locale } from '.'

/** Textos y lecciones en el idioma activo. */
export function useI18n(): Locale {
  const [{ language }] = useStored('settings')
  return LOCALES[resolveLocale(language, navigator.languages)]
}
