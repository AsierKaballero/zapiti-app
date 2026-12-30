/** Texto traducido de un paso. La estructura (cartas, respuesta correcta, dibujo) sale siempre de `src/content`. */
export type StepText = { title: string; body: readonly string[] } | { question: string; why: string; options?: readonly string[] }
/** `null` deja sitio a un ejercicio generado, que se traduce solo. */
export interface LessonText { title: string; summary: string; items: readonly (StepText | null)[] }
export interface RuleText { title: string; body: readonly string[]; note?: string }

export interface ContentText { lessons: Record<string, LessonText>; rules: Record<string, RuleText> }
