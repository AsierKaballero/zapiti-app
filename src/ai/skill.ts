/** Nivel de un bot. Los números definen cómo piensa y cuánto se fija en las señas. */
export type SkillId = 'aprendiz' | 'parroquiano' | 'maestro' | 'experto'

export interface Skill {
  id: SkillId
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
  /** Probabilidad de subir una apuesta rival con buena mano. */
  raise: number
  /** Probabilidad de apostar de farol. */
  bluff: number
  /** Confianza de más (o de menos) al querer una apuesta: el temple de cada uno. */
  nerve: number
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
  /** Probabilidad de que se le escape su gesto cuando hay motivo, y de hacerlo sin él. */
  tell: number
  falseTell: number
  /** Duración del gesto en ms y cuántas veces lo repite mientras le miran esperando. */
  tellMs: number
  tellTimes: number
  /** De las veces que se delata, cuántas es con su frase en vez de con el gesto. La frase se oye sin mirarle. */
  tellAloud: number
  /** Cuánto habla en la mesa y cuánto tarda en decidir. 1 = lo normal. */
  talk: number
  pace: number
}

export const SKILLS: Record<SkillId, Skill> = {
  aprendiz: {
    id: 'aprendiz',
    rating: 900, simulations: 24, noise: 0.3, betAt: 0.74, aggression: 0.28, raise: 0.5, bluff: 0.08, nerve: 0, betRead: 0, attention: 0.35, rivalTrust: 0.3, falseSena: 0, senaMs: 2000, senaDelay: 1500, guard: 0, tell: 0.95, falseTell: 0.04, tellMs: 2200, tellTimes: 9, tellAloud: 0.5, talk: 1, pace: 1,
  },
  parroquiano: {
    id: 'parroquiano',
    rating: 1200, simulations: 90, noise: 0.16, betAt: 0.69, aggression: 0.3, raise: 0.65, bluff: 0.12, nerve: 0, betRead: 0.15, attention: 0.65, rivalTrust: 0.65, falseSena: 0.05, senaMs: 1200, senaDelay: 4500, guard: 0.5, tell: 0.75, falseTell: 0.1, tellMs: 1500, tellTimes: 3, tellAloud: 0.45, talk: 1, pace: 1,
  },
  maestro: {
    id: 'maestro',
    rating: 1500, simulations: 200, noise: 0.05, betAt: 0.65, aggression: 0.32, raise: 0.8, bluff: 0.15, nerve: 0, betRead: 0.35, attention: 0.85, rivalTrust: 0.75, falseSena: 0.1, senaMs: 750, senaDelay: 8000, guard: 0.8, tell: 0.45, falseTell: 0.15, tellMs: 950, tellTimes: 2, tellAloud: 0.35, talk: 1, pace: 1,
  },
  experto: {
    id: 'experto',
    rating: 1750, simulations: 500, noise: 0, betAt: 0.64, aggression: 0.34, raise: 0.85, bluff: 0.18, nerve: 0, betRead: 0.5, attention: 0.98, rivalTrust: 0.85, falseSena: 0.15, senaMs: 500, senaDelay: 11000, guard: 0.92, tell: 0.25, falseTell: 0.15, tellMs: 600, tellTimes: 1, tellAloud: 0.25, talk: 1, pace: 1,
  },
}

export const SKILL_ORDER: readonly SkillId[] = ['aprendiz', 'parroquiano', 'maestro', 'experto']

/**
 * Manera de jugar de un personaje. El nivel dice lo bien que juega; el estilo, cómo.
 * Son ajustes sobre el nivel, así que un mismo personaje sirve en varias ligas.
 */
export interface Style {
  /** Multiplica las ganas de cantar y de subir con buena mano. */
  bold: number
  raise: number
  /** Multiplica los faroles. */
  bluff: number
  /** Se suma a la seguridad que pide para cantar: negativo, apuesta con menos. */
  betAt: number
  nerve: number
  /** Multiplica las señas falsas y se suma a lo que capta de las ajenas. */
  tricks: number
  eye: number
  /** Se suma al error al valorar: los de familias fáciles se equivocan más que otro de su mismo nivel. */
  slip: number
  talk: number
  pace: number
}

export const NEUTRAL: Style = { bold: 1, raise: 1, bluff: 1, betAt: 0, nerve: 0, tricks: 1, eye: 0, slip: 0, talk: 1, pace: 1 }

const chance = (x: number) => Math.min(0.98, Math.max(0, x))
export const withStyle = (skill: Skill, style: Style): Skill => ({
  ...skill,
  noise: skill.noise + style.slip,
  aggression: chance(skill.aggression * style.bold),
  raise: chance(skill.raise * style.raise),
  bluff: chance(skill.bluff * style.bluff),
  betAt: chance(skill.betAt + style.betAt),
  nerve: skill.nerve + style.nerve,
  falseSena: chance(skill.falseSena * style.tricks),
  attention: chance(skill.attention + style.eye),
  talk: skill.talk * style.talk,
  pace: skill.pace * style.pace,
})

/** Nivel de los bots por asiento: rival de la derecha, compañero y rival de la izquierda. */
export type TableSkills = readonly [SkillId, SkillId, SkillId]
export const sameSkill = (id: SkillId): TableSkills => [id, id, id]
/** El rival más fuerte: es el nivel con el que se anota la partida. */
export const topRival = ([right, , left]: TableSkills): SkillId => (SKILLS[right].rating >= SKILLS[left].rating ? right : left)
