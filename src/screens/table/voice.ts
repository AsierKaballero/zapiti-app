import type { CharacterId } from '../../content/characters'
import { SAYINGS } from '../../content/sayings'
import { LOCALES, type Messages } from '../../i18n'
import type { SeenSena } from '../../ai'
import type { Speech } from '../../table'

/** Cada personaje celebra, encaja y presume a su manera; lo demás se dice igual. */
export const speechOf = (t: Messages, speech: Speech, who?: CharacterId): string =>
  who && speech === 'delata' ? SAYINGS[who]?.text ?? t.voices[who].delata : who && (speech === 'gana' || speech === 'pierde' || speech === 'farol') ? t.voices[who][speech] : t.speech[speech]

/** Una seña contada: a quién se le ha visto y qué significa. */
export const tellOf = (t: Messages, { from, sena }: SeenSena, names: readonly string[]): string => t.table.tell(names[from], t.senas[sena].toLowerCase())

/** La frase que delata a un personaje, para su ficha: si la dice en A Fala, con lo que quiere decir. */
export const sayingOf = (t: Messages, who: CharacterId): string => {
  const own = SAYINGS[who], meaning = t.voices[who].delata
  return own ? `«${own.text}». ${t.logros.inSpeech(LOCALES[own.speech].label, meaning)}` : `«${meaning}».`
}
