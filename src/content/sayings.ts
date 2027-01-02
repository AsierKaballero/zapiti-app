import type { ExpressionId } from '../table/expressions'
import type { CharacterId } from './characters'

/** Hablas de A Fala: son también claves de `LOCALES`. */
export type Variety = 'manegu' | 'valverdeiru' | 'lagarteiru'

export interface Saying {
  text: string
  /** Habla en la que lo dice. */
  speech: Variety
}

/**
 * Personajes que se delatan en su habla de A Fala, sea cual sea el idioma de la app. Lo que quiere
 * decir está en `voices[id].delata` de cada idioma, que es también lo que dicen los demás.
 * Las palabras salen del glosario; las frases las ha compuesto Claude y faltan por revisar con hablantes.
 */
export const SAYINGS: Partial<Record<CharacterId, Saying>> = {
  evaristo: { text: 'Hoixhi a sorti é miña', speech: 'manegu' },
  nico: { text: 'Esta vai de verdai', speech: 'valverdeiru' },
  silvestre: { text: 'Istu é de verdai', speech: 'lagarteiru' },
  casilda: { text: 'Istu é mel', speech: 'valverdeiru' },
}

/** Lo que dices tú al ganar, si lo eliges en Premios. Lo que quiere decir está en `prizes.names.phrase` de cada idioma. */
export const BOASTS = {
  manegu: { text: 'Hoixhi gañamus nos', speech: 'manegu' },
  valverdeiru: { text: 'A vitoria é nosa', speech: 'valverdeiru' },
  lagarteiru: { text: 'Sempris gaña u millol', speech: 'lagarteiru' },
} as const satisfies Record<string, Saying>

/** Dichos de los pueblos donde se habla A Fala. Lo que quieren decir está en `expressions.names` de cada idioma, como los de los demás. */
export const LOCAL_SAYINGS: Partial<Record<ExpressionId, Saying>> = {
  'dicho-dehesa': { text: 'Con bo viñu, boa sorti', speech: 'manegu' },
  'dicho-monte': { text: 'Castañas asás i boa lumi', speech: 'lagarteiru' },
  'dicho-colmenar': { text: 'A millol mel é a nosa', speech: 'valverdeiru' },
}
