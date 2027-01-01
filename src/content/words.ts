import type { Variety } from './sayings'

const all = (word: string): Record<Variety, string> => ({ manegu: word, valverdeiru: word, lagarteiru: word })
const each = (manegu: string, valverdeiru: string, lagarteiru: string): Record<Variety, string> => ({ manegu, valverdeiru, lagarteiru })

/**
 * Palabras de A Fala para coleccionar, tal como las recoge cada habla el «Diccionariu de A Fala» (2022).
 * Lo que quieren decir está en `notebook.words.means` de cada idioma. Se guardan por su clave: se pueden añadir, no renombrar.
 */
export const WORDS = {
  juego: each('xhugu', 'xogu', 'ixhogu'),
  lumbre: all('lumi'),
  suerte: all('sorti'),
  abuelo: all('yeyu'),
  golondrina: each('anduriña', 'golondrina', 'anduriña'),
  vino: all('viñu'),
  queso: each('queixhu', 'queixu', 'queixhu'),
  todavia: all('inda'),
  mentira: all('mintira'),
  nino: all('mininu'),
  aceite: each('adeiti', 'aceiti', 'adeiti'),
  brasas: all('borrallá'),
  vecino: each('vidiñu', 'viciñu', 'vidiñu'),
  oveja: all('ovella'),
  llave: all('chavi'),
  dehesa: each('devesha', 'devesa', 'devesha'),
  nadie: all('naidi'),
  vendimia: each('vindima', 'vendimia', 'vindima'),
  hoguera: all('fogueira'),
  olivo: each('oliveira', 'oliveira', 'uliveira'),
  alacena: all('lacena'),
  estrella: each('estrela', 'estrela', 'istrela'),
  hoja: all('folla'),
  pueblo: all('lugal'),
} as const satisfies Record<string, Record<Variety, string>>
export type WordId = keyof typeof WORDS
export const WORD_IDS = Object.keys(WORDS) as WordId[]
export const VARIETIES: readonly Variety[] = ['manegu', 'valverdeiru', 'lagarteiru']
export const isVariety = (language: string | null): language is Variety => VARIETIES.some((v) => v === language)

/** Acertar una palabra, o acabar una partida con la app en A Fala, la apunta en el cuaderno. */
export const learnWord = (known: readonly WordId[], id: WordId): WordId[] => (known.includes(id) ? [...known] : [...known, id])
export const missing = (known: readonly WordId[]): WordId[] => WORD_IDS.filter((id) => !known.includes(id))

/** Una pregunta: la palabra en una de las hablas y tres significados, uno bueno. `turn` la cambia de sitio y de habla. */
export interface Question { id: WordId; variety: Variety; options: WordId[] }
export function questionOf(id: WordId, turn: number): Question {
  const at = WORD_IDS.indexOf(id), others = [5 + (turn % 5), 12 + (turn % 7)].map((step) => WORD_IDS[(at + step) % WORD_IDS.length])
  const options = [...others]
  options.splice((at + turn) % 3, 0, id)
  // La forma de Valverde se parece a veces al castellano: se pregunta por una que no lo sea.
  return { id, variety: VARIETIES[[0, 2][(at + turn) % 2]], options }
}
