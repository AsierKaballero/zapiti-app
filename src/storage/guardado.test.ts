import { describe, expect, it } from 'vitest'
import { catchUp } from '../achievements/catchUp'
import { FEAT_IDS } from '../achievements/feats'
import { MILESTONE_IDS } from '../achievements/milestones'
import { SKILLS } from '../ai'
import { CLANS } from '../clans/clans'
import { CANTOS } from '../content/cantos'
import { castOf, CHARACTERS } from '../content/characters'
import { LESSONS } from '../content/lessons'
import { VARIANTS } from '../content/places'
import { idsOf, SLOTS } from '../content/prizes'
import { WORD_IDS } from '../content/words'
import { SENAS } from '../engine'
import type { ArchivedGame } from '../history/archive'
import { replayHand } from '../history/log'
import { LOCALE_IDS } from '../i18n'
import { optionsOf, TRAIT_KINDS } from '../profile/traits'
import { TIERS } from '../ranking/leagues'
import { LocalTable } from '../table'
import { TABLES } from '../tour/tour'
import PUBLISHED from './publicado.json'
import { DEFAULTS, RESCUE, Storage, type Schema } from './storage'

/** Lo que guardaba cada versión publicada, sacado de ella jugando (`npm run guardado`). */
const SAMPLES = Object.entries(import.meta.glob<Record<string, unknown>>('./muestras/*.json', { eager: true, import: 'default' })).map(([path, data]) => [path.slice(11, -5), data] as const)
const KEYS = Object.keys(DEFAULTS) as (keyof Schema)[]

/** Almacén de prueba, con sitio para `room` caracteres. */
function memory(data: Record<string, unknown>, room = Infinity) {
  const raw = new Map(Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]))
  const used = () => [...raw.values()].reduce((n, v) => n + v.length, 0)
  const write = (key: string, value: string) => { if (used() - (raw.get(key)?.length ?? 0) + value.length > room) return false; raw.set(key, value); return true }
  return { raw, storage: new Storage({ read: (k) => raw.get(k) ?? null, write }) }
}

/** Juega lo primero que se pueda hasta acabar la partida. */
function finish(table: LocalTable): LocalTable {
  for (let i = 0; i < 20000 && table.getSnapshot().view.phase !== 'fin-partida'; i++) {
    table.tick(200)
    const { view, canAct } = table.getSnapshot()
    if (view.phase.startsWith('fin')) table.send({ type: 'deal' })
    else if (view.legal.alVer) table.send({ type: 'al-ver', play: true })
    else if (view.legal.answer) table.send({ type: 'answer', answer: 'quiero' })
    else if (view.legal.play && canAct) table.send({ type: 'play', card: view.cards[0] })
  }
  return table
}

describe.each(SAMPLES)('guardado por la versión %s', (_, data) => {
  it('se lee todo y no se pierde nada', () => {
    const { raw, storage } = memory(data)
    for (const key of KEYS) if (data[key] !== undefined) {
      // El nivel de la mesa pasó de uno para todos a uno por jugador.
      const { skill, ...rest } = (key === 'game' ? data[key] : {}) as { skill?: string }
      expect(storage.get(key), key).toMatchObject((skill ? rest : data[key]) as object)
    }
    expect([...raw.keys()].filter((k) => k.startsWith(RESCUE))).toEqual([])
  })
  it('la partida a medias sigue donde estaba y se puede acabar', () => {
    const { skills, seed, state, log, cast } = memory(data).storage.get('game')!
    const table = new LocalTable({ skills, seed, resume: state, log })
    expect(table.save()).toMatchObject((data.game as { state: object }).state)
    expect(table.getSnapshot().view.rules.handLimit).not.toBeUndefined()
    expect(castOf({ cast, seed }).every(Boolean)).toBe(true)
    expect(finish(table).getSnapshot().view.phase).toBe('fin-partida')
  })
  it('el historial se puede repasar', () => {
    for (const { rules, hands, scores } of memory(data).storage.get('games')) expect(hands.map((h) => replayHand(rules, h)).at(-1)!.at(-1)!.after.scores).toEqual(scores)
  })
  it('buscar logros nuevos no quita los que había', async () => {
    const { storage } = memory(data), before = storage.get('feats'), { hand } = storage.get('records')
    await catchUp(storage, async () => undefined)
    for (const [id, n] of Object.entries(before)) expect(storage.get('feats')[id as keyof typeof before]).toBeGreaterThanOrEqual(n)
    expect(storage.get('records').hand).toBeGreaterThanOrEqual(hand)
  })
})

describe('nombres que se guardan', () => {
  const now: Record<keyof typeof PUBLISHED, readonly string[]> = {
    personajes: CHARACTERS.map((c) => c.id), niveles: Object.keys(SKILLS), senas: SENAS.map((s) => s.id), cantos: Object.keys(CANTOS), idiomas: LOCALE_IDS, lecciones: LESSONS.map((l) => l.id),
    escalones: TIERS.map((t) => t.id), escenarios: VARIANTS, logros: FEAT_IDS, hitos: MILESTONE_IDS, palabras: WORD_IDS, premios: SLOTS.flatMap((s) => idsOf(s).map((id) => `${s}/${id}`)),
    familias: CLANS.map((c) => c.id), 'mesas-de-la-gira': TABLES,
    regalos: CLANS.flatMap((c) => c.gifts.map((g) => g.id)), rasgos: TRAIT_KINDS.flatMap((k) => optionsOf(k).map((id) => `${k}/${id}`)),
  }
  it.each(Object.keys(PUBLISHED) as (keyof typeof PUBLISHED)[])('%s: lo publicado sigue existiendo y lo nuevo está apuntado', (kind) => {
    const published: readonly string[] = PUBLISHED[kind]
    expect(published.filter((id) => !now[kind].includes(id)), 'Estos nombres están en partidas o premios guardados: no se pueden quitar ni cambiar').toEqual([])
    expect(now[kind].filter((id) => !published.includes(id)), 'Añade estos nombres a src/storage/publicado.json').toEqual([])
  })
})

describe('cuando algo va mal', () => {
  // La última que tiene también perfil y foto, que no todas guardan.
  const [, latest] = SAMPLES.filter(([, data]) => data.profile && data.portrait).at(-1)!

  it.each([['roto', '{roto'], ['de otra forma', '[1]'], ['vacío', 'null']])('un ranking %s se aparta antes de empezar otro', (_, text) => {
    const { raw, storage } = memory({ ...latest, ranking: text })
    expect(storage.get('ranking')).toEqual(DEFAULTS.ranking)
    storage.set('ranking', { ...DEFAULTS.ranking, rating: 900 })
    expect(raw.get(`${RESCUE}ranking`)).toBe(text)
    expect(storage.get('feats')).toMatchObject(latest.feats as object)
  })
  it('una partida que no se puede seguir se aparta y deja empezar otra', () => {
    const game = JSON.stringify({ ...(latest.game as object), state: { phase: 'jugar' } }), { raw, storage } = memory({ ...latest, game })
    expect(storage.get('game')).toBeNull()
    expect(raw.get(`${RESCUE}game`)).toBe(game)
  })
  it('una mano del reto que no se puede seguir no se lleva la racha', () => {
    const { storage } = memory({ daily: { ...DEFAULTS.daily, day: '2027-01-02', streak: 9, current: { state: {}, log: [] } } })
    expect(storage.get('daily')).toMatchObject({ streak: 9, day: '2027-01-02', current: null })
  })
  it('sin sitio, la partida en curso se guarda a costa de las fotos y del historial más antiguo', () => {
    const [game] = latest.games as ArchivedGame[], games = Array.from({ length: 8 }, (_, i) => ({ ...game, at: new Date(2027, 0, 9 - i).toISOString() }))
    // Las fotos son pequeñas: quitarlas no basta y hay que recortar también el historial.
    const data = { ...latest, games, portrait: { of: 'ovidio', src: 'data:,' }, figure: { of: 'ovidio', src: 'data:,' } }, full = Object.values(data).reduce((n, v) => n + JSON.stringify(v).length, 0)
    const { raw, storage } = memory(data, full)
    const current = storage.get('game')!, longer = { ...current, log: [...current.log!, ...game.hands, ...game.hands] }
    storage.set('game', longer)
    expect(JSON.parse(raw.get('game')!)).toEqual(JSON.parse(JSON.stringify(longer)))
    expect(JSON.parse(raw.get('games')!)).toEqual(games.slice(0, 4))
    expect(storage.get('games')).toEqual(games.slice(0, 4))
    expect([raw.get('portrait'), raw.get('figure')]).toEqual(['null', 'null'])
    for (const key of ['ranking', 'feats', 'profile', 'daily'] as const) expect(JSON.parse(raw.get(key)!)).toEqual(data[key as keyof typeof data])
  })
  it('lo que guarda otra pestaña no se pisa', () => {
    const { raw, storage } = memory(latest)
    storage.get('ranking')
    raw.set('ranking', JSON.stringify({ ...DEFAULTS.ranking, rating: 1234 }))
    storage.refresh('ranking')
    expect(storage.get('ranking').rating).toBe(1234)
  })
})
