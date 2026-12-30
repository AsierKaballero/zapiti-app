/** Nivel de un bot. Los números definen cómo piensa y cuánto se fija en las señas. */
export type SkillId = 'aprendiz' | 'parroquiano' | 'maestro' | 'experto'

export interface Skill {
  id: SkillId
  name: string
  description: string
  /** Fuerza de referencia para el ranking (escala Elo). */
  rating: number
  /** Manos imaginadas en cada decisión. */
  simulations: number
  /** Error al valorar sus opciones (0 = ninguno). */
  noise: number
  /** Seguridad mínima para cantar o subir una apuesta. */
  betAt: number
  /** Probabilidad de atreverse cuando apostar le conviene. */
  aggression: number
  /** Probabilidad de apostar de farol. */
  bluff: number
  /** Cuánto supone que un rival que apuesta lleva buenas cartas (de 0 a 1). */
  betRead: number
  /** Probabilidad de captar una seña que hacen mientras te mira. */
  attention: number
  /** Cuánto se fía de una seña cazada al rival. */
  rivalTrust: number
  /** Probabilidad de engañar con una seña falsa al rival que le mira cuando su compañero no le ve. */
  falseSena: number
  /** Duración de sus señas en ms: cuanto menos, más cuesta cazarlas. */
  senaMs: number
  /** Hasta cuándo puede guardarse una seña, en ms desde el reparto. Más espera = señas en mitad de la mano. */
  senaDelay: number
  /** Probabilidad de aguantarse la seña cuando nota que un rival le mira. */
  guard: number
}

export const SKILLS: Record<SkillId, Skill> = {
  aprendiz: {
    id: 'aprendiz', name: 'Aprendiz', description: 'Señas lentas, al empezar la mano',
    rating: 900, simulations: 24, noise: 0.3, betAt: 0.86, aggression: 0.3, bluff: 0, betRead: 0, attention: 0.35, rivalTrust: 0.3, falseSena: 0, senaMs: 2000, senaDelay: 1500, guard: 0,
  },
  parroquiano: {
    id: 'parroquiano', name: 'Parroquiano', description: 'Se fija más y a veces va de farol',
    rating: 1200, simulations: 90, noise: 0.16, betAt: 0.8, aggression: 0.35, bluff: 0.05, betRead: 0.3, attention: 0.65, rivalTrust: 0.65, falseSena: 0.05, senaMs: 1200, senaDelay: 4500, guard: 0.5,
  },
  maestro: {
    id: 'maestro', name: 'Maestro', description: 'Señas rápidas en cualquier ronda',
    rating: 1500, simulations: 200, noise: 0.05, betAt: 0.77, aggression: 0.4, bluff: 0.1, betRead: 0.7, attention: 0.85, rivalTrust: 0.75, falseSena: 0.1, senaMs: 750, senaDelay: 8000, guard: 0.8,
  },
  experto: {
    id: 'experto', name: 'Experto', description: 'Disimula si le miras y engaña',
    rating: 1750, simulations: 500, noise: 0, betAt: 0.76, aggression: 0.45, bluff: 0.15, betRead: 1, attention: 0.98, rivalTrust: 0.85, falseSena: 0.15, senaMs: 500, senaDelay: 11000, guard: 0.92,
  },
}

export const SKILL_ORDER: readonly SkillId[] = ['aprendiz', 'parroquiano', 'maestro', 'experto']

/** Nivel de los bots por asiento: rival de la derecha, compañero y rival de la izquierda. */
export type TableSkills = readonly [SkillId, SkillId, SkillId]
export const sameSkill = (id: SkillId): TableSkills => [id, id, id]
/** El rival más fuerte: es el nivel con el que se anota la partida. */
export const topRival = ([right, , left]: TableSkills): SkillId => (SKILLS[right].rating >= SKILLS[left].rating ? right : left)
