import { expect, it } from 'vitest'
import { FEAT_IDS, featOf } from '../achievements/feats'
import { NO_DEEDS } from '../achievements/milestones'
import type { Progress } from '../achievements/progress'
import { NO_DAILY } from '../challenge/progress'
import { LOCALES } from '../i18n'
import { LESSONS } from './lessons'
import { earned, idsOf, newPrizes, SLOTS, worn } from './prizes'

const none: Progress = { feats: {}, lessons: [], quiz: [], deeds: NO_DEEDS, daily: NO_DAILY, dossier: {} }

it('se empieza con un tapete, un reverso y unos chinos, y sin título', () => {
  expect(SLOTS.map((slot) => earned(slot, none))).toEqual([['verde'], ['rombos'], ['laton'], []])
  expect(worn('title', 'farol', none)).toBeNull()
})

it('los tapetes del reto no se pierden al cortar la racha', () => {
  expect(earned('felt', { ...none, daily: { ...NO_DAILY, best: 7, streak: 0, perfect: 1 } })).toEqual(['verde', 'granate', 'azul', 'miel'])
})

it('lo que no se ha ganado o no existe se queda en lo de siempre', () => {
  expect(worn('felt', 'azul', none)).toBe('verde')
  expect(worn('felt', 'dorado', none)).toBe('verde')
  expect(worn('felt', 'granate', { ...none, daily: { ...NO_DAILY, best: 3 } })).toBe('granate')
})

it('un logro puede dar varios premios y se avisan una vez', () => {
  const two = { ...none, feats: { farol: 5 } }, three = { ...none, feats: { farol: 15 } }
  expect(newPrizes(none, two)).toEqual([{ slot: 'back', id: 'bellota' }])
  expect(newPrizes(two, three)).toEqual([{ slot: 'title', id: 'farol' }])
  expect(newPrizes(three, three)).toEqual([])
  expect(newPrizes(none, { ...none, lessons: LESSONS.map((l) => l.id) })).toEqual([{ slot: 'back', id: 'olivo' }])
})

it('todo premio y todo logro con niveles tiene su nombre en cada idioma', () => {
  for (const { t } of Object.values(LOCALES)) for (const slot of SLOTS) for (const id of idsOf(slot)) expect((t.prizes.names[slot] as Record<string, string>)[id], `${slot} ${id}`).toBeTruthy()
  expect(idsOf('title')).toEqual(FEAT_IDS.filter((id) => featOf(id).levels.length > 1))
})
