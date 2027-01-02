import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { FEAT_IDS, featOf } from '../achievements/feats'
import { withEverything } from '../achievements/everything'
import { NO_DEEDS } from '../achievements/milestones'
import type { Progress } from '../achievements/progress'
import { NO_DAILY } from '../challenge/progress'
import { LOCALES } from '../i18n'
import { DEFAULTS } from '../storage/storage'
import { recordGame } from '../achievements/dossier'
import { LESSONS } from './lessons'
import { WORD_IDS } from './words'
import { earned, idsOf, newPrizes, prizeOf, SLOTS, worn } from './prizes'
import { GARMENTS, putOn } from './wardrobe'
import { shown } from './prizes'
import { NO_PURSE } from '../market/purse'

const none: Progress = { feats: {}, lessons: [], quiz: [], deeds: NO_DEEDS, daily: NO_DAILY, dossier: {}, tour: {}, words: [], purse: NO_PURSE }

it('se empieza con lo sencillo puesto y sin título', () => {
  expect(SLOTS.map((slot) => earned(slot, none))).toEqual([['propio'], [], [], [], [], [], [], ['verde'], ['comun'], ['rombos'], ['laton'], ['aplauso'], ['nuestra'], [], [], ['madera']])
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

it('la baraja de la Sierra se gana con las familias y hay que elegirla', () => {
  const all = withEverything(none)
  expect(worn('deck', 'sierra', none)).toBe('comun')
  expect(worn('deck', DEFAULTS.settings.deck, all)).toBe('comun')
  expect(worn('deck', 'sierra', all)).toBe('sierra')
  expect(newPrizes(none, all)).not.toContainEqual({ slot: 'deck', id: 'sierra' })
})

it('un logro puede dar varios premios y se avisan una vez', () => {
  const two = { ...none, feats: { farol: 5 } }, three = { ...none, feats: { farol: 15 } }
  expect(newPrizes(none, two)).toEqual([{ slot: 'back', id: 'bellota' }, { slot: 'celebration', id: 'chinos' }])
  expect(newPrizes(two, three)).toEqual([{ slot: 'outfit', id: 'ganster' }, { slot: 'title', id: 'farol' }])
  expect(newPrizes(three, three)).toEqual([])
  expect(newPrizes(none, { ...none, lessons: LESSONS.map((l) => l.id) })).toEqual([{ slot: 'outfit', id: 'vareador' }, { slot: 'back', id: 'olivo' }])
})

it('todo premio y todo logro con niveles tiene su nombre en cada idioma', () => {
  for (const { t } of Object.values(LOCALES)) for (const slot of SLOTS) for (const id of idsOf(slot)) expect((t.prizes.names[slot] as Record<string, string>)[id], `${slot} ${id}`).toBeTruthy()
  expect(idsOf('title')).toEqual(FEAT_IDS.filter((id) => featOf(id).levels.length > 1))
})

it('cada atuendo tiene su malla y su muestra, y se gana con un logro o se compra', () => {
  for (const id of idsOf('outfit').slice(1)) {
    expect(existsSync(`src/escena/modelos/atuendo-${id}.bin`) && existsSync(`src/ui/atuendos/${id}.webp`), id).toBe(true)
    expect(['feat', 'milestone', 'sale'], id).toContain(prizeOf('outfit', id).goal?.kind)
  }
})

it('cada prenda suelta tiene su malla y su muestra', () => {
  for (const slot of GARMENTS) for (const id of idsOf(slot)) {
    const { goal } = prizeOf(slot, id) as { goal?: { kind: string } }
    expect(existsSync(`src/escena/modelos/${goal?.kind === 'outfit' ? 'atuendo' : `prenda-${slot}`}-${id}.bin`) && existsSync(`src/ui/prendas/${slot}-${id}.webp`), `${slot} ${id}`).toBe(true)
  }
})

it('el sombrero de un atuendo ganado se puede llevar suelto, y se avisa solo del atuendo', () => {
  const after = { ...none, feats: { farol: 15 } }
  expect([worn('hat', 'ganster', none), worn('hat', 'ganster', after)]).toEqual([null, 'ganster'])
  expect(newPrizes(none, after).filter((w) => w.slot === 'hat')).toEqual([])
})

it('un atuendo que ya no se vende solo lo ve quien lo compró, que lo conserva con sus prendas', () => {
  const buyer = { ...none, purse: { ...NO_PURSE, bought: { 'outfit/herrero': 450 } } }
  expect([shown('outfit', none).includes('herrero'), shown('outfit', buyer).includes('herrero')]).toEqual([false, true])
  expect([worn('outfit', 'herrero', buyer), worn('hat', 'fragua', buyer), worn('jacket', 'mandil', buyer), worn('hat', 'velo', buyer)]).toEqual(['herrero', 'fragua', 'mandil', null])
})

it('una prenda se suma a lo puesto y un atuendo entero quita las sueltas', () => {
  const some = putOn(putOn(DEFAULTS.settings, 'hat', 'boina'), 'shirt', 'rayas')
  expect(some).toMatchObject({ outfit: 'propio', hat: 'boina', shirt: 'rayas' })
  expect(putOn(some, 'outfit', 'pastor')).toMatchObject({ outfit: 'pastor', hat: null, shirt: null })
  expect(putOn(some, 'felt', 'azul')).toMatchObject({ hat: 'boina', felt: 'azul' })
})

it('los sellos dan celebraciones y las palabras, frases', () => {
  const dossier = recordGame({}, ['vitoria', 'remedios', 'nico'], true, false)
  expect(newPrizes(none, { ...none, dossier })).toEqual([{ slot: 'celebration', id: 'hojas' }])
  expect(newPrizes(none, { ...none, words: WORD_IDS.slice(0, 8) })).toEqual([{ slot: 'phrase', id: 'manegu' }])
})
