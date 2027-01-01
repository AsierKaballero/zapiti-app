import type { CharacterId } from '../../content/characters'
import type { Messages } from '../../i18n'
import type { SeenSena } from '../../ai'
import type { Speech } from '../../table'

/** Cada personaje celebra, encaja y presume a su manera; lo demás se dice igual. */
export const speechOf = (t: Messages, speech: Speech, who?: CharacterId): string =>
  who && (speech === 'gana' || speech === 'pierde' || speech === 'farol') ? t.voices[who][speech] : t.speech[speech]

/** Una seña contada: a quién se le ha visto y qué significa. */
export const tellOf = (t: Messages, { from, sena }: SeenSena, names: readonly string[]): string => t.table.tell(names[from], t.senas[sena].toLowerCase())
