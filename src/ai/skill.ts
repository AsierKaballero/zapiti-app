/** Nivel de un bot. Los números definen cómo piensa y cuánto se fija en las señas. */
export type SkillId = 'aprendiz' | 'parroquiano' | 'maestro'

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
  /** Probabilidad de captar una seña que hacen mientras te mira. */
  attention: number
  /** Cuánto se fía de una seña cazada al rival. */
  rivalTrust: number
  /** Probabilidad de hacer una seña falsa. */
  falseSena: number
  /** Duración de sus señas en ms: cuanto menos, más cuesta cazarlas. */
  senaMs: number
}

export const SKILLS: Record<SkillId, Skill> = {
  aprendiz: {
    id: 'aprendiz', name: 'Aprendiz', description: 'Señas lentas y pocos faroles',
    rating: 900, simulations: 24, noise: 0.18, betAt: 0.86, aggression: 0.3, bluff: 0.02, attention: 0.35, rivalTrust: 0.3, falseSena: 0, senaMs: 2000,
  },
  parroquiano: {
    id: 'parroquiano', name: 'Parroquiano', description: 'Se fija y sabe cuándo trucar',
    rating: 1200, simulations: 90, noise: 0.09, betAt: 0.8, aggression: 0.35, bluff: 0.04, attention: 0.65, rivalTrust: 0.65, falseSena: 0.04, senaMs: 1300,
  },
  maestro: {
    id: 'maestro', name: 'Maestro', description: 'Señas de un suspiro y buena vista',
    rating: 1500, simulations: 260, noise: 0, betAt: 0.76, aggression: 0.45, bluff: 0.06, attention: 0.9, rivalTrust: 0.8, falseSena: 0.1, senaMs: 850,
  },
}

export const SKILL_ORDER: readonly SkillId[] = ['aprendiz', 'parroquiano', 'maestro']
