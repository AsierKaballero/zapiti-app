import { sameSkill, type SkillId, type TableSkills } from '../ai'
import type { GiftId } from '../clans/clans'
import type { DossierState } from '../achievements/dossier'
import type { FeatId, FeatState } from '../achievements/feats'
import { NO_DEEDS, type Deeds } from '../achievements/milestones'
import { NO_RECORDS, type Records } from '../achievements/records'
import { NO_DAILY, type DailyState } from '../challenge/progress'
import type { CantosId } from '../content/cantos'
import type { CharacterId } from '../content/characters'
import { completeWins, type PlaceWins, type Variant } from '../content/places'
import type { PrizeIds } from '../content/prizes'
import type { WordId } from '../content/words'
import type { GameState } from '../engine'
import { NO_GUIDE, type GuideState } from '../guide/hands'
import type { ArchivedGame } from '../history/archive'
import type { HandLog } from '../history/log'
import type { LocaleId } from '../i18n'
import { completeRanking, INITIAL_RANKING, type RankingState } from '../ranking/ranking'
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
  felt: PrizeIds['felt']
  deck: PrizeIds['deck']
  back: PrizeIds['back']
  chinos: PrizeIds['chinos']
  title: PrizeIds['title'] | null
  celebration: PrizeIds['celebration']
  phrase: PrizeIds['phrase']
  /** Regalos de las familias que se han guardado para no verlos. */
  putAway: GiftId[]
  /** Con quién se juega de pareja; `null`: quien toque. */
  partner: CharacterId | null
  /** Logro que se persigue: su avance se ve en Inicio. */
  pinned: FeatId | null
  /** Modo de prueba. Se lee con `isTesting` (`src/app/testing.ts`), que lo apaga en la versión final. */
  testing: boolean
}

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
  /** Palabras de A Fala apuntadas en el cuaderno. */
  words: WordId[]
  /** Partidas ganadas en cada variante de cada escenario. */
  places: PlaceWins
  /** Mesas ganadas en cada pueblo de la gira. */
  tour: TourState
  /** Lo hecho fuera de la mesa y las marcas personales. */
  deeds: Deeds
  records: Records
  /** Lo que el jugador elige enseñar en su perfil. */
  profile: Profile
  /** Última foto del personaje con su atuendo. `of` dice de quién y con qué: si no coincide, se hace otra. */
  portrait: { of: string; src: string } | null
  match: Match | null
  history: Match[]
}

export const DEFAULTS: Schema = {
  settings: { language: null, name: '', pace: 1, senaLabels: 'aprendiz', tips: 'aprendiz', alVerStake: 2, allTied: 'mano', cantos: 'comun', table3d: true, sound: true, vibration: true, outfit: 'propio', felt: 'verde', deck: 'comun', back: 'rombos', chinos: 'laton', title: null, celebration: 'aplauso', phrase: 'nuestra', putAway: [], partner: null, pinned: null, testing: true },
  ranking: INITIAL_RANKING,
  lessons: [],
  quiz: [],
  game: null,
  games: [],
  daily: NO_DAILY,
  guide: NO_GUIDE,
  dossier: {},
  feats: {},
  words: [],
  places: {},
  tour: {},
  deeds: NO_DEEDS,
  records: NO_RECORDS,
  profile: NO_PROFILE,
  portrait: null,
  match: null,
  history: [],
}

/** Persistencia mínima: hoy `localStorage`; mañana, almacenamiento nativo o una cuenta. */
export interface Backend {
  read(key: string): string | null
  write(key: string, value: string): void
}

const PREFIX = 'zapiti.v1.'

const browser: Backend = {
  read: (key) => { try { return localStorage.getItem(PREFIX + key) } catch { return null } },
  write: (key, value) => { try { localStorage.setItem(PREFIX + key, value) } catch { /* modo privado o sin espacio: se sigue sin guardar */ } },
}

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
    this.backend.write(key, JSON.stringify(value))
    this.listeners.forEach((l) => l())
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private load<K extends keyof Schema>(key: K): Schema[K] {
    const raw = this.backend.read(key)
    const fallback = DEFAULTS[key]
    if (raw === null) return fallback
    try {
      const value = migrate(key, JSON.parse(raw), () => this.get('games')) as Schema[K]
      // Los ajustes nuevos toman su valor por defecto en datos antiguos.
      return fallback && value && typeof fallback === 'object' && !Array.isArray(fallback) ? { ...fallback, ...value } : value
    } catch {
      return fallback
    }
  }
}

/** Adapta lo guardado por versiones anteriores. */
function migrate(key: keyof Schema, value: unknown, games: () => readonly ArchivedGame[]): unknown {
  // «Tú» era el nombre por defecto; ahora depende del idioma.
  if (key === 'settings' && (value as Settings | null)?.name === 'Tú') return { ...(value as Settings), name: '' }
  // Rankings de antes de las ligas, las rachas y el recuento de partidas.
  if (key === 'ranking' && value) return completeRanking(value as RankingState, (value as RankingState).totals ? [] : games().filter((g) => g.abandoned).map((g) => g.at))
  // Victorias de cuando había variantes al atardecer.
  if (key === 'places' && value) return completeWins(value as Record<string, number>)
  // Partidas de cuando toda la mesa tenía el mismo nivel.
  if (key !== 'game' || !value) return value
  const { skill, ...game } = value as { skill?: SkillId }
  return skill ? { ...game, skills: sameSkill(skill) } : value
}

export const storage = new Storage()
