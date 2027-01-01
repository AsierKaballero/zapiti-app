import { describe, expect, it } from 'vitest'
import { sameSkill, SKILLS } from '../ai'
import { es } from '../i18n/locales/es'
import { tierName } from '../i18n'
import { DEFAULT_RULES, FORMATS } from '../engine'
import { DEFAULTS, Storage } from '../storage/storage'
import { moveTier, nextTier, skillsFor, TIERS, tierAt, tierOf, tierProgress } from './leagues'
import { awardPoints, challenge, completeRanking, eloDelta, INITIAL_RANKING, ladder, matchWeight, playedIn, recordMatch, START_RATING, winRate, type RankingState } from './ranking'

const play = (skills: Parameters<typeof recordMatch>[1]['skills'], won: boolean) => recordMatch(INITIAL_RANKING, { at: '', won, chicas: [1, 0], skills }).matches[0]

describe('ranking', () => {
  it('ganar a rivales mejores da más y perder con ellos quita menos', () => {
    expect(play(sameSkill('experto'), true).delta).toBeGreaterThan(play(sameSkill('aprendiz'), true).delta)
    expect(play(sameSkill('experto'), false).delta).toBeGreaterThan(play(sameSkill('aprendiz'), false).delta)
  })
  it('un compañero fuerte hace que la victoria valga menos', () => {
    expect(play(['maestro', 'experto', 'maestro'], true).delta).toBeLessThan(play(['maestro', 'aprendiz', 'maestro'], true).delta)
  })
  it('sitúa al jugador en la clasificación', () => {
    expect(ladder('Asier', 5000)[0].you).toBe(true)
  })
})

it('una partida rápida mueve la mitad de puntos', () => {
  expect(matchWeight({ ...DEFAULT_RULES, ...FORMATS.rapida })).toBe(0.5)
  expect(eloDelta(1000, 1000, true, 0.5)).toBe(eloDelta(1000, 1000, true) / 2)
})

describe('racha', () => {
  const run = (results: string, from = INITIAL_RANKING) => [...results].reduce((s, r) => recordMatch(s, { at: '', won: r === 'G', chicas: [0, 0], skills: sameSkill('aprendiz') }), from)
  it('crece al ganar, se corta al perder y recuerda la mejor', () => {
    expect(run('GGG')).toMatchObject({ streak: 3, bestStreak: 3 })
    expect(run('GGGPG')).toMatchObject({ streak: 1, bestStreak: 3 })
    expect(run('P')).toMatchObject({ streak: 0, bestStreak: 0 })
  })
  it('no se pierde aunque el historial se recorte', () => {
    expect(run('G'.repeat(205)).streak).toBe(205)
  })
  it('se calcula del historial en un ranking antiguo', () => {
    const { rating, matches } = run('GGGPGG')
    expect(completeRanking({ rating, matches })).toMatchObject({ streak: 2, bestStreak: 3 })
  })
})

describe('ligas', () => {
  const after = (state: RankingState, won: boolean) => recordMatch(state, { at: '', won, chicas: [0, 0], skills: sameSkill('parroquiano') })
  const at = (rating: number): RankingState => ({ rating, tier: tierAt(rating).id, best: tierAt(rating).id, streak: 0, bestStreak: 0, peak: rating, totals: INITIAL_RANKING.totals, matches: [] })

  it('se empieza en Bronce III y los escalones suben siempre', () => {
    expect(tierName(es, tierOf(INITIAL_RANKING))).toBe('Bronce III')
    TIERS.slice(1).forEach((t, i) => expect(t.from).toBeGreaterThan(TIERS[i].from))
    expect(new Set(TIERS.map((t) => t.id)).size).toBe(TIERS.length)
    expect(TIERS.slice(0, 4).map((t) => tierName(es, t))).toEqual(['Bronce III', 'Bronce II', 'Bronce I', 'Plata III'])
    expect(nextTier(TIERS[TIERS.length - 1])).toBeNull()
    expect(es.leagues.bellota.about).toBeTruthy()
  })
  it('ganar asciende y se recuerda la mejor liga', () => {
    let state = after(at(849), true)
    expect(state.tier).toBe('bronce-2')
    for (let i = 0; i < 40; i++) state = after(state, false)
    expect(state.tier).toBe('bronce-3')
    expect(state.best).toBe('bronce-2')
  })
  it('una sola derrota recién ascendido no baja, en ningún escalón', () => {
    for (const t of TIERS) for (const skill of ['aprendiz', 'experto'] as const)
      expect(recordMatch(at(t.from || START_RATING), { at: '', won: false, chicas: [0, 1], skills: sameSkill(skill) }).tier).toBe(t.id)
  })
  it('baja al agotar el margen, sin rebotar', () => {
    const plata = tierAt(950)
    expect(moveTier(plata, 910, 40).id).toBe('plata-3')
    expect(moveTier(plata, 909, 40).id).toBe('bronce-1')
  })
  it('los rivales nunca son más flojos al subir, y ganarles permite seguir subiendo', () => {
    const rivals = TIERS.map((t) => { const [right, , left] = skillsFor(t); return SKILLS[right].rating + SKILLS[left].rating })
    rivals.slice(1).forEach((r, i) => expect(r).toBeGreaterThanOrEqual(rivals[i]))
    for (const t of TIERS) expect(challenge(skillsFor(t))).toBeGreaterThanOrEqual(t.from)
    expect(skillsFor(TIERS[0])).toEqual(sameSkill('aprendiz'))
  })
  it('el avance va de 0 a 1', () => {
    expect(tierProgress(tierAt(800), 800, START_RATING)).toBe(0)
    expect(tierProgress(tierAt(825), 825, START_RATING)).toBe(0.5)
    expect(tierProgress(tierAt(950), 920, START_RATING)).toBe(0)
    expect(tierProgress(tierAt(2000), 2000, START_RATING)).toBe(1)
  })
  it('un ranking guardado sin liga entra en la que le toca y conserva sus partidas', () => {
    const { matches } = after(at(1190), true)
    const old = new Storage({ read: (k) => (k === 'ranking' ? JSON.stringify({ rating: 1000, matches }) : null), write: () => {} }).get('ranking')
    expect(old).toMatchObject({ rating: 1000, tier: 'plata-3', best: 'oro-3', streak: 1, bestStreak: 1, matches })
    expect(DEFAULTS.ranking.tier).toBe('bronce-3')
  })
})

it('los puntos del reto suman sin contar como partida, y pueden ascender', () => {
  const next = awardPoints(INITIAL_RANKING, 9)
  expect(next.rating).toBe(INITIAL_RANKING.rating + 9)
  expect(next.matches).toEqual(INITIAL_RANKING.matches)
  expect(awardPoints(INITIAL_RANKING, 400).tier).not.toBe(INITIAL_RANKING.tier)
  expect(awardPoints(INITIAL_RANKING, -5).rating).toBe(INITIAL_RANKING.rating)
})

describe('recuento de partidas', () => {
  const skills = sameSkill('aprendiz')
  const play = (s: RankingState, how: 'G' | 'P' | 'A') => recordMatch(s, { at: '', won: how === 'G', chicas: [0, 0], skills, ...(how === 'A' && { abandoned: true }) })

  it('separa los abandonos de las derrotas, que puntúan igual', () => {
    const s = (['G', 'G', 'P', 'A'] as const).reduce(play, INITIAL_RANKING)
    expect(s.totals).toEqual({ won: 2, lost: 1, abandoned: 1 })
    expect(winRate(s.totals)).toBe(0.5)
    expect(play(INITIAL_RANKING, 'A').rating).toBe(play(INITIAL_RANKING, 'P').rating)
  })
  it('sigue contando cuando el historial se recorta', () => {
    let s = INITIAL_RANKING
    for (let i = 0; i < 250; i++) s = play(s, 'G')
    expect(s.matches.length).toBeLessThan(250)
    expect(playedIn(s.totals)).toBe(250)
  })
  it('sin partidas no hay porcentaje', () => expect(winRate(INITIAL_RANKING.totals)).toBeNull())
  it('recuerda la puntuación más alta aunque se pierda después', () => {
    const top = play(INITIAL_RANKING, 'G')
    expect(play(top, 'P').peak).toBe(top.rating)
  })
  it('cuenta las partidas de antes y reconoce las abandonadas por el historial', () => {
    const match = (at: string, won: boolean) => ({ at, won, skill: 'aprendiz', chicas: [0, 0], delta: 0, rating: 820 })
    const data: Record<string, unknown> = { ranking: { rating: 800, matches: [match('c', false), match('b', false), match('a', true)] }, games: [{ at: 'c', abandoned: true }, { at: 'b' }, { at: 'a' }] }
    const { totals, peak } = new Storage({ read: (k) => (k in data ? JSON.stringify(data[k]) : null), write: () => {} }).get('ranking')
    expect(totals).toEqual({ won: 1, lost: 1, abandoned: 1 })
    expect(peak).toBe(820)
  })
})
