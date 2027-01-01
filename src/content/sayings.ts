import type { CharacterId } from './characters'

export interface Saying {
  text: string
  /** Habla en la que lo dice: clave de `LOCALES`. */
  speech: 'manegu' | 'valverdeiru' | 'lagarteiru'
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
