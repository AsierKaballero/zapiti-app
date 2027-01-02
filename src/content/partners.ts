import type { Sight } from '../ai'
import { LEAGUES, type LeagueId } from '../ranking/leagues'
import type { CharacterId } from './characters'
import { JOINS } from './neighbours'
import { STYLES, type FamilyId } from './styles'

/** Cómo cuenta cada uno lo que ve: se queda corto, lo dice tal cual o se viene arriba. */
export type Temper = 'cauto' | 'justo' | 'echado'
const TEMPERS: Record<FamilyId, Temper> = { prudente: 'cauto', equilibrado: 'justo', lanzado: 'echado', farolero: 'echado', cazador: 'justo' }
const BOAST: Record<Temper, number> = { cauto: -0.12, justo: 0, echado: 0.14 }
export const temperOf = (id: CharacterId): Temper => TEMPERS[STYLES[id].family]

/** La experiencia la da la liga en la que aparece; el carácter añade lo suyo: los cazadores de señas ven más. */
const experience = (league: LeagueId) => LEAGUES.findIndex((l) => l.id === league) / (LEAGUES.length - 1)
export function sightOf(id: CharacterId): Sight {
  const eye = Math.min(1, 0.25 + 0.55 * experience(JOINS[id]) + 0.6 * STYLES[id].play.eye)
  return { eye, boast: BOAST[temperOf(id)] }
}

/** El ojo para las señas, de 1 a `MAX_EYE`, para enseñarlo. */
export const MAX_EYE = 5
export const eyeOf = (id: CharacterId): number => Math.min(MAX_EYE, 1 + Math.floor(((sightOf(id).eye - 0.25) / 0.75) * MAX_EYE))
