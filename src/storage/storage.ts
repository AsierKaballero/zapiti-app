import { sameSkill, SKILLS, type SkillId, type TableSkills } from '../ai'
import type { GiftId } from '../clans/clans'
import type { DossierState } from '../achievements/dossier'
import type { FeatId, FeatState } from '../achievements/feats'
import type { MateState } from '../achievements/mates'
import { NO_DEEDS, type Deeds } from '../achievements/milestones'
import { NO_RECORDS, type Records } from '../achievements/records'
import { NO_DAILY, type DailyState } from '../challenge/progress'
import type { CantosId } from '../content/cantos'
import type { CharacterId } from '../content/characters'
import { completeWins, type PlaceWins, type Variant } from '../content/places'
import type { GoodId } from '../content/market'
import type { PrizeIds } from '../content/prizes'
import type { WordId } from '../content/words'
import { DEFAULT_RULES, viewFor, type GameState } from '../engine'
import { NO_GUIDE, type GuideState } from '../guide/hands'
import type { ArchivedGame } from '../history/archive'
import type { HandLog } from '../history/log'
import type { LocaleId } from '../i18n'
import { completeRanking, INITIAL_RANKING, type RankingState } from '../ranking/ranking'
import { NO_PURSE, type Purse } from '../market/purse'
import { NO_PROFILE, type Profile } from '../profile/profile'
import type { Match } from '../scorebook/scorebook'
import type { TourState, TourTable } from '../tour/tour'

export interface Settings {
  /** `null`: el del dispositivo. */
  language: LocaleId | null
  /** Vacío hasta que se escribe uno. */
  name: string
  /** 1 = normal. */
  pace: number
  /** Escribe el significado de las señas que ves. */
  senaLabels: 'aprendiz' | 'siempre' | 'nunca'
  /** Botón de consejo en la mesa. */
  tips: 'aprendiz' | 'siempre' | 'nunca'
  /** Valor de la mano al ver: las fuentes no coinciden. */
  alVerStake: 1 | 2
  allTied: 'mano' | 'nadie'
  cantos: CantosId
  /** Mesa y personajes en 3D. */
  table3d: boolean
  sound: boolean
  /** Solo donde el navegador lo permite. */
  vibration: boolean
  /** Premios que se llevan puestos. */
  /** Atuendo del personaje del perfil. */
  outfit: PrizeIds['outfit']
  /** Prendas sueltas. Mandan sobre las del atuendo; `null`: la del atuendo o la suya. */
  hat: PrizeIds['hat'] | null
  shirt: PrizeIds['shirt'] | null
  jacket: PrizeIds['jacket'] | null
  trousers: PrizeIds['trousers'] | null
  accessory: PrizeIds['accessory'] | null
  jewel: PrizeIds['jewel'] | null
  felt: PrizeIds['felt']
  deck: PrizeIds['deck']
  back: PrizeIds['back']
  chinos: PrizeIds['chinos']
  title: PrizeIds['title'] | null
  /** Emblema junto al nombre y marco del retrato, del mercado. */
  emblem: PrizeIds['emblem'] | null
  frame: PrizeIds['frame']
  celebration: PrizeIds['celebration']
  phrase: PrizeIds['phrase']
  /** Regalos de las familias que se han guardado para no verlos. */
  putAway: GiftId[]
  /** Con quién se juega de pareja; `null`: quien toque. */
  partner: CharacterId | null
  /** Logro que se persigue: su avance se ve en Inicio. */
  pinned: FeatId | null
  /** Artículo del mercado para el que se ahorra: lo que falta se ve en Inicio. */
  wish: GoodId | null
  /** El mercado, en lista en vez de paseando por la plaza. */
  marketList: boolean
  /** Modo de prueba. Se lee con `isTesting` (`src/app/testing.ts`), que lo apaga en la versión final. */
  testing: boolean
}

type SavedGame = NonNullable<Schema['game']>

/** Todo lo que se guarda. Una clave por apartado, para poder sincronizarlos por separado más adelante. */
export interface Schema {
  settings: Settings
  ranking: RankingState
  lessons: string[]
  /** Lecciones acabadas sin fallar ninguna pregunta. */
  quiz: string[]
  /** Partida en curso. `helped`: se ha pedido algún consejo. Sin `cast`, quién se sienta lo dice la semilla; sin `place`, el escenario es el de la liga. */
  game: { skills: TableSkills; seed: number; state: GameState; log?: readonly HandLog[]; place?: Variant; cast?: readonly CharacterId[]; helped?: boolean; /** La mesa de la gira, si es de ella. */ tour?: TourTable } | null
  /** Partidas acabadas contra bots, para repasarlas. */
  games: ArchivedGame[]
  /** Reto diario: avance, racha y mano a medias. */
  daily: DailyState
  /** Primera partida guiada: por qué mano va y con cuántos chinos. */
  guide: GuideState
  /** Lo averiguado de cada personaje y los logros por jugadas. */
  dossier: DossierState
  feats: FeatState
  /** Lo jugado de pareja con cada uno. */
  mates: MateState
  /** Palabras de A Fala apuntadas en el cuaderno. */
  words: WordId[]
  /** Partidas ganadas en cada variante de cada escenario. */
  places: PlaceWins
  /** Mesas ganadas en cada pueblo de la gira. */
  tour: TourState
  /** Lo hecho fuera de la mesa y las marcas personales. */
  deeds: Deeds
  records: Records
  /** Pirritas cobradas y lo comprado en el mercado. */
  purse: Purse
  /** Lo que el jugador elige enseñar en su perfil. */
  profile: Profile
  /** Última foto del personaje con su atuendo. `of` dice de quién y con qué: si no coincide, se hace otra. */
  portrait: { of: string; src: string } | null
  /** Lo mismo, de cuerpo entero, para el perfil. */
  figure: { of: string; src: string } | null
  match: Match | null
  history: Match[]
}

export const DEFAULTS: Schema = {
  settings: { language: null, name: '', pace: 1, senaLabels: 'aprendiz', tips: 'aprendiz', alVerStake: 2, allTied: 'mano', cantos: 'comun', table3d: true, sound: true, vibration: true, outfit: 'propio', hat: null, shirt: null, jacket: null, trousers: null, accessory: null, jewel: null, felt: 'verde', deck: 'comun', back: 'rombos', chinos: 'laton', title: null, emblem: null, frame: 'madera', celebration: 'aplauso', phrase: 'nuestra', putAway: [], partner: null, pinned: null, wish: null, marketList: false, testing: true },
  ranking: INITIAL_RANKING,
  lessons: [],
  quiz: [],
  game: null,
  games: [],
  daily: NO_DAILY,
  guide: NO_GUIDE,
  dossier: {},
  feats: {},
  mates: {},
  words: [],
  places: {},
  tour: {},
  deeds: NO_DEEDS,
  records: NO_RECORDS,
  purse: NO_PURSE,
  profile: NO_PROFILE,
  portrait: null,
  figure: null,
  match: null,
  history: [],
}

/** Persistencia mínima: hoy `localStorage`; mañana, almacenamiento nativo o una cuenta. */
export interface Backend {
  read(key: string): string | null
  /** `false`: no cabe. */
  write(key: string, value: string): boolean | void
}

const PREFIX = 'zapiti.v1.'

const browser: Backend = {
  read: (key) => { try { return localStorage.getItem(PREFIX + key) } catch { return null } },
  write: (key, value) => { try { localStorage.setItem(PREFIX + key, value); return true } catch (e) { return !(e instanceof DOMException && e.name === 'QuotaExceededError') /* en modo privado se sigue sin guardar */ } },
}

/** Donde se aparta lo que esta versión no sabe leer, para no escribir encima y que otra pueda recuperarlo. */
export const RESCUE = 'rescate.'

export class Storage {
  private cache: Partial<Schema> = {}
  private listeners = new Set<() => void>()
  private backend: Backend

  constructor(backend: Backend = browser) {
    this.backend = backend
  }

  get<K extends keyof Schema>(key: K): Schema[K] {
    if (!(key in this.cache)) this.cache[key] = this.load(key)
    return this.cache[key] as Schema[K]
  }

  set<K extends keyof Schema>(key: K, value: Schema[K]): void {
    this.cache[key] = value
    // Las fotos del personaje se pueden volver a hacer: no quitan sitio a lo demás.
    while (this.backend.write(key, JSON.stringify(this.cache[key])) === false && key !== 'portrait' && key !== 'figure' && this.makeRoom());
    this.listeners.forEach((l) => l())
  }

  /** Otra pestaña ha guardado algo: se vuelve a leer, para no escribir encima con lo de antes. */
  refresh(key: string): void {
    if (!(key in this.cache)) return
    delete this.cache[key as keyof Schema]
    this.listeners.forEach((l) => l())
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /** Deja sitio a la partida en curso y a los premios a costa de las fotos y de las partidas más antiguas del historial. */
  private makeRoom(): boolean {
    const games = this.get('games')
    if (this.get('portrait') || this.get('figure')) this.cache.portrait = this.cache.figure = null
    else if (games.length > 1) this.cache.games = games.slice(0, Math.ceil(games.length / 2))
    else return false
    for (const photo of ['portrait', 'figure'] as const) this.backend.write(photo, JSON.stringify(this.get(photo)))
    this.backend.write('games', JSON.stringify(this.cache.games))
    return true
  }

  private load<K extends keyof Schema>(key: K): Schema[K] {
    const raw = this.backend.read(key)
    const fallback = DEFAULTS[key]
    if (raw === null) return fallback
    try {
      const value = migrate(key, JSON.parse(raw), () => this.get('games')) as Schema[K]
      if (fallback !== null && (value === null || typeof value !== typeof fallback || Array.isArray(value) !== Array.isArray(fallback))) throw new Error(`${key}: ilegible`)
      // Los ajustes nuevos toman su valor por defecto en datos antiguos.
      return fallback && value && typeof fallback === 'object' && !Array.isArray(fallback) ? { ...fallback, ...value } : value
    } catch {
      this.backend.write(RESCUE + key, raw)
      return fallback
    }
  }
}

/** Una mano guardada, lista para seguir: las reglas nuevas toman su valor por defecto. Si no se puede seguir, lanza un error, porque bloquearía la mesa. */
function playable(saved: GameState): GameState {
  const state = { ...saved, rules: { ...DEFAULT_RULES, ...saved.rules } }
  viewFor(state, 0)
  return state
}

/** Adapta lo guardado por versiones anteriores. Si lanza un error, lo guardado se aparta y ese apartado empieza de cero. */
function migrate(key: keyof Schema, value: unknown, games: () => readonly ArchivedGame[]): unknown {
  // «Tú» era el nombre por defecto; ahora depende del idioma.
  if (key === 'settings' && (value as Settings | null)?.name === 'Tú') return { ...(value as Settings), name: '' }
  // Rankings de antes de las ligas, las rachas y el recuento de partidas.
  if (key === 'ranking' && value) return completeRanking(value as RankingState, (value as RankingState).totals ? [] : games().filter((g) => g.abandoned).map((g) => g.at))
  // Victorias de cuando había variantes al atardecer.
  if (key === 'places' && value) return completeWins(value as Record<string, number>)
  if (key === 'daily' && (value as DailyState | null)?.current) {
    const daily = value as DailyState, { current } = daily
    // Si la mano a medias no se puede seguir, se repite; la racha y las estrellas no se tocan.
    try { return { ...daily, current: { ...current, state: playable(current!.state) } } } catch { return { ...daily, current: null } }
  }
  // Partidas de cuando toda la mesa tenía el mismo nivel.
  if (key !== 'game' || !value) return value
  const { skill, ...game } = value as SavedGame & { skill?: SkillId }
  const skills = skill ? sameSkill(skill) : game.skills
  if (skills.length !== 3 || !skills.every((s) => Object.hasOwn(SKILLS, s))) throw new Error('game: nivel desconocido')
  return { ...game, skills, state: playable(game.state) }
}

export const storage = new Storage()
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key?.startsWith(PREFIX)) storage.refresh(e.key.slice(PREFIX.length)) })
