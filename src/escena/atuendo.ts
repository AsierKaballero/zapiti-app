import type { Modelo, Pieza } from './malla'
import CUERPOS from './modelos/cuerpos.json'

/** Lo que dice un atuendo de sí mismo. Lo escribe `scripts/modelos/atuendos.py`. */
export interface MetaAtuendo {
  /** Color de las mangas. */
  manga: string
  /** Dónde se mete el pelo bajo el sombrero: altura del ala, radio de la copa por dentro y altura de la copa. */
  recoge: [ala: number, radio: number, alto: number]
  paja: number
}
/** Medidas de un cuerpo respecto al maniquí sobre el que se cosen los atuendos. Es lo único que hace falta saber de alguien para vestirlo. */
export interface Cuerpo { craneo: readonly number[]; hombros: number; pecas?: number }
export const cuerpoDe = (id: string): Cuerpo => (CUERPOS as Record<string, Cuerpo>)[id] ?? { craneo: [1, 1, 1], hombros: 1 }

/** Centro del cráneo y del cuello del maniquí. */
const CRANEO = .18, FONDO = -.03
const paso = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }

/** La misma pieza con cada punto movido. */
function mueve(p: Pieza, f: (v: [number, number, number]) => void): Pieza {
  const v = new Float32Array(p.n * 3), x: [number, number, number] = [0, 0, 0]
  let q = 1e-6
  for (let i = 0; i < p.n; i++) {
    for (let e = 0; e < 3; e++) x[e] = (p.P[i * 3 + e] / 4095) * p.q
    f(x); v.set(x, i * 3); q = Math.max(q, Math.abs(x[0]), Math.abs(x[1]), Math.abs(x[2]))
  }
  return { ...p, q, P: Int16Array.from(v, (n) => Math.round((n / q) * 4095)) }
}

function tinta(p: Pieza, color: string): Pieza {
  const c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)), C = p.C.slice(), base = [C[0], C[1], C[2]]
  // El puño viene en un tono más oscuro que la manga.
  for (let i = 0; i < p.n; i++) { const igual = base.every((b, e) => Math.abs(b - p.C[i * 4 + e]) < 5); for (let e = 0; e < 3; e++) C[i * 4 + e] = c[e] * (igual ? 1 : .86) }
  return { ...p, C }
}

/**
 * Viste un cuerpo: le quita su ropa y su tocado, le pone los del atuendo a su medida y le recoge el pelo bajo la copa.
 * No toca los modelos originales. Sirve igual para un vecino que para un cuerpo creado por el jugador.
 */
export function viste<M extends { tocado: 'straw' | 'scarf' | null }>(quien: Modelo<M>, atuendo: Modelo<MetaAtuendo>, { craneo: [cx, cy, cz], hombros, pecas }: Cuerpo): Modelo<M> {
  const { manga, recoge: [ala, radio, alto], paja } = atuendo.meta, piezas: Record<string, Pieza> = {}
  const ultimo = Object.keys(quien.piezas).filter((n) => n.startsWith('hat')).at(-1)
  for (const [nombre, p] of Object.entries(quien.piezas)) {
    if (nombre.startsWith('cloth')) continue
    if (nombre.startsWith('hat')) { if (pecas && nombre === ultimo) piezas.hatPecas = p; continue }
    if (nombre === 'hair') piezas.hair = mueve(p, (v) => {
      const y = (v[1] - CRANEO) / cy + CRANEO, cabe = paso(ala - .16, ala + .04, y)
      if (!cabe) return
      const x = v[0] / cx, z = (v[2] - FONDO) / cz, r = Math.hypot(x, z), tope = radio * Math.sqrt(Math.max(.05, 1 - (Math.max(0, y - ala) / (alto * 1.15 - ala + .35)) ** 2)), k = r > tope ? 1 + (tope / r - 1) * cabe : 1
      v[0] *= k; v[2] = FONDO + (v[2] - FONDO) * k
      if (y > alto - .06) v[1] = (alto - .06 - CRANEO) * cy + CRANEO
    })
    else piezas[nombre] = nombre.startsWith('arm_') ? tinta(p, manga) : p
  }
  for (const [nombre, p] of Object.entries(atuendo.piezas)) piezas[nombre] = mueve(p, nombre.startsWith('hat')
    ? (v) => { v[0] *= cx; v[1] = (v[1] - CRANEO) * cy + CRANEO; v[2] = (v[2] - FONDO) * cz + FONDO }
    // El cuello mide casi lo mismo en todos: solo se ensancha de ahí hacia los hombros.
    : (v) => { v[0] *= 1 + (hombros - 1) * Math.max(paso(.40, .95, Math.abs(v[0])), paso(-2.0, -2.5, v[1])) })
  return { meta: { ...quien.meta, tocado: paja ? 'straw' : null }, piezas }
}
