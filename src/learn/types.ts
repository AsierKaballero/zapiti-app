import type { CardId, SenaId } from '../engine'

/** Apoyo visual de un paso. */
export type Visual =
  | { kind: 'cards'; cards: readonly CardId[] }
  | { kind: 'hierarchy' }
  | { kind: 'rounds'; rounds: readonly ('nosotros' | 'ellos' | 'empate')[] }
  | { kind: 'ladder' }
  | { kind: 'coins'; points: number }
  | { kind: 'sena'; sena: SenaId; flash?: boolean }

export interface InfoStep { kind: 'info'; title: string; body: readonly string[]; visual?: Visual }
export interface ChoiceStep { kind: 'choice'; question: string; options: readonly string[]; answer: number; why: string; visual?: Visual }
/** Tocar una carta. Las opciones son cartas; `null` es «empate». */
export interface CardStep { kind: 'card'; question: string; options: readonly CardId[]; answer: CardId | null; tie: boolean; why: string }
export interface OrderStep { kind: 'order'; question: string; cards: readonly CardId[]; why: string }
export type Step = InfoStep | ChoiceStep | CardStep | OrderStep

/** Un paso escrito a mano, o un generador que crea ejercicios nuevos cada vez. */
export type LessonItem = Step | { generate: 'winner' | 'order' | 'sena' | 'sena-flash' | 'coins'; times: number }
export interface Lesson { id: string; title: string; summary: string; items: readonly LessonItem[] }
