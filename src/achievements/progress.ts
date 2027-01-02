import type { Schema } from '../storage/storage'

/** Lo que hace falta saber para decidir logros y premios. Son apartados de lo guardado: una cuenta podrá traer los suyos. */
export const PROGRESS_KEYS = ['feats', 'lessons', 'quiz', 'deeds', 'daily', 'dossier', 'words', 'tour', 'purse'] as const
export type Progress = Pick<Schema, (typeof PROGRESS_KEYS)[number]>

export const progressFrom = (get: <K extends keyof Schema>(key: K) => Schema[K]): Progress =>
  ({ feats: get('feats'), lessons: get('lessons'), quiz: get('quiz'), deeds: get('deeds'), daily: get('daily'), dossier: get('dossier'), words: get('words'), tour: get('tour'), purse: get('purse') })
