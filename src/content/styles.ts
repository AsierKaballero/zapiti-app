import { NEUTRAL, type Style } from '../ai'
import type { TableStyle } from '../table'
import type { CharacterId } from './characters'

/** Maneras de jugar, a grandes rasgos. */
export type FamilyId = 'prudente' | 'equilibrado' | 'lanzado' | 'farolero' | 'cazador'

/** Gestos que delatan. No se parecen a ninguna seña: en las señas solo se mueven la cara y un dedo. */
export type TellId = 'panuelo' | 'bigote' | 'frente' | 'ala' | 'barba' | 'gafas' | 'dedos' | 'mono' | 'cartas' | 'nuca' | 'abeja' | 'trenza' | 'cuenta' | 'cabeza' | 'tierra' | 'nudillos'

export interface CharacterStyle extends TableStyle { family: FamilyId; tell: TellId }

const FAMILIES: Record<FamilyId, Style> = {
  prudente: { ...NEUTRAL, bold: 0.7, raise: 0.5, bluff: 0.15, betAt: 0.04, nerve: -0.05, slip: 0.14, talk: 0.7, pace: 1.1 },
  equilibrado: { ...NEUTRAL, slip: 0.1 },
  lanzado: { ...NEUTRAL, bold: 1.6, raise: 1.4, bluff: 1.2, betAt: -0.08, nerve: 0.05, slip: 0.06, talk: 1.3, pace: 0.8 },
  farolero: { ...NEUTRAL, bold: 1.2, raise: 1.2, bluff: 3, betAt: -0.03, nerve: 0.02, slip: 0.02, tricks: 1.5 },
  cazador: { ...NEUTRAL, bold: 0.95, raise: 1.1, bluff: 0.8, tricks: 2, eye: 0.15 },
}

const style = (family: FamilyId, tell: TellId, shows: 'farol' | 'juego', own: Partial<Style> = {}): CharacterStyle => ({ family, tell, shows, play: { ...FAMILIES[family], ...own } })

/** Maneras de jugar, de la más fácil de ganar a la más difícil. */
export const FAMILY_ORDER: readonly FamilyId[] = ['prudente', 'equilibrado', 'lanzado', 'farolero', 'cazador']

/** Un estilo por personaje. La liga pone el nivel; aquí solo se decide su carácter. */
export const STYLES: Record<CharacterId, CharacterStyle> = {
  bernabe: style('prudente', 'cartas', 'farol', { bold: 0.6, bluff: 0.05, betAt: 0.06, pace: 1.2 }),
  vitoria: style('prudente', 'panuelo', 'farol', { nerve: -0.07 }),
  ovidio: style('equilibrado', 'frente', 'farol'),
  remedios: style('equilibrado', 'gafas', 'juego', { bluff: 0.7, pace: 1.35 }),
  fermin: style('equilibrado', 'barba', 'juego', { raise: 0.5, nerve: 0.08, talk: 0.4 }),
  zacarias: style('lanzado', 'nudillos', 'juego', { nerve: 0.09, bluff: 0.9 }),
  nico: style('lanzado', 'nuca', 'farol', { betAt: -0.11, pace: 0.6 }),
  saturnina: style('lanzado', 'mono', 'juego', { raise: 1.7, talk: 2 }),
  evaristo: style('farolero', 'dedos', 'farol', { raise: 1.6, bluff: 3.2 }),
  casilda: style('farolero', 'abeja', 'farol', { raise: 0.7, bluff: 3.6 }),
  candela: style('cazador', 'ala', 'juego', { eye: 0.3, tricks: 1 }),
  eusebio: style('cazador', 'bigote', 'farol', { tricks: 4, bluff: 1.5 }),
  // Familia del Olivar: los gestos se heredan de Vitoria o de Bernabé, así que conocer a uno ayuda con los demás.
  amparo: style('prudente', 'panuelo', 'farol', { raise: 0.9, betAt: 0.06 }),
  julian: style('prudente', 'cartas', 'farol', { bold: 0.65, pace: 1.35 }),
  ines: style('prudente', 'cartas', 'farol', { nerve: -0.1, tricks: 1.2 }),
  // Familia de la Quesería: gafas o sudor en la frente, según a quién salgan.
  justa: style('equilibrado', 'gafas', 'juego', { nerve: 0.05, talk: 1.4, eye: 0.05 }),
  marina: style('equilibrado', 'gafas', 'farol', { bluff: 1.3, pace: 0.9 }),
  mateo: style('equilibrado', 'frente', 'farol', { pace: 0.7, betAt: -0.04 }),
  // Familia de la Fragua: golpean la mesa, menos Nico y Saturnina.
  fulgencio: style('lanzado', 'nudillos', 'juego', { bold: 1.4, pace: 1.2, nerve: 0.07 }),
  damian: style('lanzado', 'nudillos', 'juego', { raise: 1.6, talk: 0.8 }),
  rocio: style('lanzado', 'nudillos', 'farol', { bluff: 1.5, pace: 0.7 }),
  // Familia de la Dehesa: tamborilean con los dedos.
  leonor: style('farolero', 'dedos', 'farol', { bluff: 3.4, pace: 1.3, nerve: 0.05 }),
  adela: style('farolero', 'dedos', 'juego', { bluff: 2, raise: 1.4, eye: 0.08 }),
  alvaro: style('farolero', 'dedos', 'farol', { bold: 1.4, raise: 1.7, pace: 0.8 }),
  diego: style('farolero', 'dedos', 'juego', { nerve: 0.08, tricks: 2, talk: 0.7 }),
  // Familia del Colmenar: espantan una abeja que no está.
  meliton: style('farolero', 'abeja', 'juego', { bluff: 3.2, tricks: 2.5, talk: 1.3, pace: 1.2 }),
  gabriel: style('farolero', 'abeja', 'farol', { raise: 0.9, talk: 1.3 }),
  jimena: style('farolero', 'abeja', 'juego', { bluff: 2.6, talk: 0.5, tricks: 2 }),
  hugo: style('farolero', 'abeja', 'farol', { bluff: 3.8, talk: 1.8, pace: 0.7 }),
  // Familia de la Huerta: se llevan la mano al sombrero.
  basilisa: style('cazador', 'ala', 'juego', { eye: 0.35, bluff: 0.5, pace: 1.3 }),
  lorenzo: style('cazador', 'ala', 'farol', { bold: 1.1, talk: 0.7 }),
  elvira: style('cazador', 'ala', 'juego', { eye: 0.25, talk: 1.6, raise: 1.3 }),
  bruno: style('cazador', 'ala', 'farol', { eye: 0.25, tricks: 3, talk: 0.5 }),
  // Familia del Monte: ellos se atusan el bigote y ellas, la trenza.
  ramona: style('cazador', 'trenza', 'juego', { bold: 1.2, raise: 1.4 }),
  silvestre: style('cazador', 'bigote', 'juego', { eye: 0.3, nerve: 0.05, talk: 0.6 }),
  vera: style('cazador', 'trenza', 'farol', { tricks: 3.5, bluff: 1.4 }),
  martin: style('cazador', 'bigote', 'farol', { tricks: 3, bluff: 1.2, pace: 1.15 }),
  // Familia de la Botica: cuentan con los dedos.
  hipolito: style('prudente', 'cuenta', 'farol', { nerve: 0.02, tricks: 1.3, pace: 1.35 }),
  aurelia: style('prudente', 'cuenta', 'farol', { bluff: 0.25, talk: 0.9 }),
  celso: style('prudente', 'cuenta', 'juego', { bold: 0.8, pace: 0.95 }),
  blanca: style('prudente', 'cuenta', 'juego', { betAt: 0.02, eye: 0.08 }),
  simon: style('prudente', 'cuenta', 'farol', { bluff: 0.6, talk: 1.3 }),
  // Familia del Corral: ladean la cabeza de golpe.
  petra: style('lanzado', 'cabeza', 'juego', { raise: 1.6, talk: 1.9, nerve: 0.08 }),
  gervasio: style('lanzado', 'cabeza', 'juego', { bold: 1.8, pace: 0.7 }),
  pilar: style('lanzado', 'cabeza', 'farol', { betAt: -0.05, nerve: 0.02 }),
  quica: style('lanzado', 'cabeza', 'farol', { bluff: 1.5, talk: 1.6 }),
  ramiro: style('lanzado', 'cabeza', 'juego', { raise: 1.7, bluff: 1.6, talk: 1.7 }),
  // Familia del Camposanto: se sacuden la tierra de las manos.
  severo: style('cazador', 'tierra', 'juego', { eye: 0.35, tricks: 2.5, pace: 1.35 }),
  engracia: style('cazador', 'tierra', 'juego', { bluff: 0.6, talk: 1.3 }),
  librado: style('cazador', 'tierra', 'farol', { bold: 1.1, talk: 0.4, nerve: 0.05 }),
  telmo: style('cazador', 'tierra', 'farol', { tricks: 3.5, bluff: 1.5, pace: 0.85 }),
  agueda: style('cazador', 'tierra', 'juego', { eye: 0.3, tricks: 3 }),
  tome: style('prudente', 'cartas', 'farol', { bold: 0.8, raise: 1.1, pace: 0.9 }),
}

export const styleOf = (who: { id: CharacterId }): CharacterStyle => STYLES[who.id]
