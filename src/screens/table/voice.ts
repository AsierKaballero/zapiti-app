import type { CharacterId } from '../../content/characters'
import type { PrizeIds } from '../../content/prizes'
import { BOASTS, LOCAL_SAYINGS, SAYINGS, type Saying } from '../../content/sayings'
import { LOCALES, type Messages } from '../../i18n'
import type { SeenSena } from '../../ai'
import type { Seat } from '../../engine'
import { isTreat, type ExpressionId, type Speech } from '../../table'

/** Cada personaje celebra, encaja y presume a su manera; lo demás se dice igual. */
export const speechOf = (t: Messages, speech: Speech, who?: CharacterId): string =>
  who && speech === 'delata' ? SAYINGS[who]?.text ?? t.voices[who].delata : who && (speech === 'gana' || speech === 'pierde' || speech === 'farol') ? t.voices[who][speech] : t.speech[speech]

/** Una seña contada: a quién se le ha visto, qué significa y, si la cuenta tu compañero, lo seguro que está. */
export const tellOf = (t: Messages, { from, sena, sure }: SeenSena, names: readonly string[]): string => (sure ? t.table.spotted[sure] : t.table.tell)(names[from], t.senas[sena].toLowerCase())

/** La frase que delata a un personaje, para su ficha: si la dice en A Fala, con lo que quiere decir. */
export const sayingOf = (t: Messages, who: CharacterId): string => {
  const own = SAYINGS[who], meaning = t.voices[who].delata
  return own ? `«${own.text}». ${t.logros.inSpeech(LOCALES[own.speech].label, meaning)}` : `«${meaning}».`
}

/** Lo que dices tú al ganar: una frase del idioma de la app o una de A Fala, que no se traduce. */
export const boastOf = (t: Messages, id: PrizeIds['phrase']): string => (BOASTS as Partial<Record<PrizeIds['phrase'], Saying>>)[id]?.text ?? t.prizes.names.phrase[id]

/** Cómo se llama una expresión y cómo suena: un dicho en A Fala no se traduce. */
export const expressionName = (t: Messages, id: ExpressionId): string => LOCAL_SAYINGS[id]?.text ?? t.expressions.names[id]
/** Lo que quiere decir un dicho en A Fala. */
export const expressionMeaning = (t: Messages, id: ExpressionId): string | null => (LOCAL_SAYINGS[id] ? t.expressions.names[id] : null)

/** Lo que se expresa: la frase, el nombre del gesto o a quién se convida. */
export const expressionOf = (t: Messages, { express, to }: { express: ExpressionId; to: Seat | null }, names: readonly string[]): string => {
  const name = expressionName(t, express)
  return !isTreat(express) || to === null ? name : to === 0 ? t.expressions.offerYou(name) : t.expressions.offer(name, names[to])
}
