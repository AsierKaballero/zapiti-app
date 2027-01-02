import { paso } from './cara'
import type { Outfit } from '../content/wardrobe'
import { cargaModelo, mueve, type Modelo, type Pieza } from './malla'
import CUERPOS from './modelos/cuerpos.json'

/** Lo que dice de sí mismo un atuendo o una prenda. Lo escriben `atuendos.py` y `prendas.py`, en `scripts/modelos`. */
interface MetaRopa {
  /** Color de las mangas, si las lleva. */
  manga?: string
  /** Dónde se mete el pelo bajo el sombrero: altura del ala, radio de la copa por dentro y altura de la copa. */
  recoge?: [ala: number, radio: number, alto: number]
  paja?: number
  /** Va debajo de la chaqueta, como una corbata. */
  bajo?: number
}
type Ropa = Modelo<MetaRopa>
/** Medidas de un cuerpo respecto al maniquí sobre el que se cosen los atuendos. Es lo único que hace falta saber de alguien para vestirlo. */
export interface Cuerpo { craneo: readonly number[]; hombros: number; pecas?: number; /** Color de su pantalón o de su falda. */ pierna?: string; falda?: number }
export const cuerpoDe = (id: string): Cuerpo => (CUERPOS as Record<string, Cuerpo>)[id] ?? { craneo: [1, 1, 1], hombros: 1 }

/** Centro del cráneo y del cuello del maniquí. */
const CRANEO = .18, FONDO = -.03
/** Ensancha la ropa de los hombros a la cadera. El cuello mide casi lo mismo en todos: no se toca. */
export const ensancha = (hombros: number) => (v: [number, number, number]) => { v[0] *= 1 + (hombros - 1) * Math.max(paso(.40, .95, Math.abs(v[0])), paso(-2.0, -2.5, v[1])) }

function tinta(p: Pieza, color: string): Pieza {
  const c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)), C = p.C.slice(), base = [C[0], C[1], C[2]]
  // El puño viene en un tono más oscuro que la manga.
  for (let i = 0; i < p.n; i++) { const igual = base.every((b, e) => Math.abs(b - p.C[i * 4 + e]) < 5); for (let e = 0; e < 3; e++) C[i * 4 + e] = c[e] * (igual ? 1 : .86) }
  return { ...p, C }
}

const mezcla = (color: string, k: number) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) * k)
/** Los pantalones lisos vienen en gris: se tiñen y el calzado se queda como está. */
function tine(p: Pieza, color: string): Pieza {
  const c = mezcla(color, 1 / 128), C = p.C.slice()
  for (let i = 0; i < p.n; i++) if (Math.max(Math.abs(C[i * 4] - C[i * 4 + 1]), Math.abs(C[i * 4 + 1] - C[i * 4 + 2])) < 5) for (let e = 0; e < 3; e++) C[i * 4 + e] = Math.min(255, C[i * 4 + e] * c[e])
  return { ...p, C }
}

/** Casillas del contorno del cuerpo: vueltas y alturas. */
const VUELTAS = 72, ALTURAS = 56, BAJO = -4.35, CIMA = -1.15, EJE = -.10
const casilla = (x: number, y: number, z: number): [number, number] => [((Math.atan2(x, z - EJE) / (2 * Math.PI) + 1) % 1) * VUELTAS, ((y - BAJO) / (CIMA - BAJO)) * ALTURAS]
/** Hasta dónde sale la ropa en cada dirección y a cada altura. */
function contorno(piezas: readonly Pieza[], estrecha = 1): Float32Array {
  const R = new Float32Array(VUELTAS * ALTURAS), v = new Float32Array(9)
  for (const { P, I, q } of piezas) for (let t = 0; t < I.length; t += 3) {
    for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) v[k * 3 + e] = (P[I[t + k] * 3 + e] / 4095) * q / (e ? 1 : estrecha)
    const lado = Math.max(Math.hypot(v[0] - v[3], v[1] - v[4], v[2] - v[5]), Math.hypot(v[0] - v[6], v[1] - v[7], v[2] - v[8])), n = Math.min(8, Math.ceil(lado / .05))
    for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) {
      const i = a / n, j = b / n, k = 1 - i - j, x = v[0] * k + v[3] * i + v[6] * j, y = v[1] * k + v[4] * i + v[7] * j, z = v[2] * k + v[5] * i + v[8] * j, [g, h] = casilla(x, y, z)
      if (h < 0 || h >= ALTURAS) continue
      const c = Math.floor(h) * VUELTAS + Math.floor(g) % VUELTAS; R[c] = Math.max(R[c], Math.hypot(x, z - EJE))
    }
  }
  return R
}
/** Cuánto hay que sacar algo hecho sobre la camisa lisa para que quede por encima de `debajo`. Suavizado, para que no se arrugue. */
function encima(debajo: Float32Array, lisa: Float32Array): (v: [number, number, number]) => void {
  const en = (d: Float32Array, g: number, h: number) => d[Math.max(0, Math.min(ALTURAS - 1, h)) * VUELTAS + ((g + VUELTAS) % VUELTAS)]
  let d: Float32Array = debajo.map((r, i) => (r && lisa[i] ? Math.max(0, Math.min(.32, r - lisa[i])) : 0))
  const pasa = (f: (g: number, h: number) => number) => { const s = new Float32Array(d.length); for (let h = 0; h < ALTURAS; h++) for (let g = 0; g < VUELTAS; g++) s[h * VUELTAS + g] = f(g, h); d = s }
  const vecinas = [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => [a, b] as const))
  pasa((g, h) => Math.max(...vecinas.map(([a, b]) => en(d, g + a, h + b)))); for (let i = 0; i < 2; i++) pasa((g, h) => vecinas.reduce((s, [a, b]) => s + en(d, g + a, h + b), 0) / 9)
  return (v) => {
    const [g, h] = casilla(...v), g0 = Math.floor(g - .5), h0 = Math.floor(h - .5), a = g - .5 - g0, b = h - .5 - h0
    const k = (en(d, g0, h0) * (1 - a) + en(d, g0 + 1, h0) * a) * (1 - b) + (en(d, g0, h0 + 1) * (1 - a) + en(d, g0 + 1, h0 + 1) * a) * b, r = Math.hypot(v[0], v[2] - EJE)
    if (k && r > 1e-3) { v[0] *= 1 + k / r; v[2] = EJE + (v[2] - EJE) * (1 + k / r) }
  }
}

const carga = (nombre: string) => cargaModelo<MetaRopa>(nombre)
const empieza = (r: Ropa | null, ...con: string[]): Pieza[] => Object.entries(r?.piezas ?? {}).flatMap(([n, p]) => (con.some((c) => n.startsWith(c)) ? [p] : []))
/** Lo que no es una prenda suelta es el sombrero de un atuendo. */
const SUELTAS = import.meta.glob('./modelos/prenda-hat-*.bin', { query: '?url' })
export const sombreroDe = (id: string) => (`./modelos/prenda-hat-${id}.bin` in SUELTAS ? `prenda-hat-${id}` : `atuendo-${id}`)
/** Pantalón de quien va con un atuendo entero. */
const PIERNA: Record<string, string> = { alcalde: '#2b3350', ganster: '#2c2c36', aceite: '#d9cdb0', jamon: '#3a2a2e', fiesta: '#2a2530', panadero: '#8f9aa3', domingo: '#4f7290', agricultor: '#46617d' }
const PROPIA = '#4a5668'

/**
 * Viste un cuerpo con un atuendo, con prendas sueltas o con las dos cosas, a su medida, y le recoge el pelo bajo el sombrero. Va por capas:
 * camisa, lo de encima, complementos y joyas. Lo de fuera se adapta a lo que lleve debajo, así que todo combina con todo.
 * No toca los modelos originales. Sirve igual para un vecino que para un cuerpo creado por el jugador. `entero`: con las piernas de pie.
 */
export async function viste<M extends { tocado: 'straw' | 'scarf' | null }>(id: string, quien: Modelo<M>, o: Outfit, entero = false): Promise<Modelo<M>> {
  const cuerpo = cuerpoDe(id), { craneo: [cx, cy, cz], hombros, pecas } = cuerpo, alguna = (s: 'shirt' | 'jacket' | 'accessory' | 'jewel' | 'trousers') => (o[s] ? carga(`prenda-${s}-${o[s]}`) : null)
  const [atuendo, sombrero, camisa, chaqueta, complemento, joya, lisa, pantalon] = await Promise.all([
    o.outfit ? carga(`atuendo-${o.outfit}`) : null, o.hat ? carga(sombreroDe(o.hat)) : null, alguna('shirt'), alguna('jacket'), alguna('accessory'), alguna('jewel'),
    o.jacket || o.accessory || o.jewel ? carga('prenda-shirt-blanca') : null, entero ? alguna('trousers') ?? carga(`prenda-trousers-${cuerpo.falda && !o.outfit ? 'lisa' : 'lisos'}`) : null,
  ])
  const gorro = sombrero ?? atuendo, piezas: Record<string, Pieza> = {}, suyo = quien.piezas
  // Con chaqueta y sin camisa, debajo va una lisa del color de sus mangas: su ropa o la del atuendo pueden abultar demasiado. La del personaje propio es fina.
  const propia = Object.keys(suyo).filter((n) => n.startsWith('cloth')), conserva = !camisa && !atuendo && (!chaqueta || id === 'propio')
  const brazo = suyo.arm_u?.C, color = atuendo?.meta.manga ?? (brazo ? `#${[0, 1, 2].map((e) => brazo[e].toString(16).padStart(2, '0')).join('')}` : '#fbf7ec')
  const dentro = camisa ? empieza(camisa, 'shirt') : conserva ? [] : atuendo && !chaqueta ? empieza(atuendo, 'cloth') : empieza(lisa, 'shirt').map((p) => pinta(p, color))
  const manga = chaqueta?.meta.manga ?? camisa?.meta.manga ?? (conserva ? undefined : color)

  const ultimo = Object.keys(suyo).filter((n) => n.startsWith('hat')).at(-1)
  for (const [nombre, p] of Object.entries(suyo)) {
    if (nombre.startsWith('cloth') && !conserva) continue
    if (nombre.startsWith('hat') && gorro) { if (pecas && nombre === ultimo) piezas.hatPecas = p; continue }
    if ((nombre === 'hair' || nombre === 'fringe') && gorro?.meta.recoge) {
      const [ala, radio, alto] = gorro.meta.recoge
      piezas[nombre] = mueve(p, (v) => {
        const y = (v[1] - CRANEO) / cy + CRANEO, cabe = paso(ala - .16, ala + .04, y)
        if (!cabe) return
        const x = v[0] / cx, z = (v[2] - FONDO) / cz, r = Math.hypot(x, z), tope = radio * Math.sqrt(Math.max(.05, 1 - (Math.max(0, y - ala) / (alto * 1.15 - ala + .35)) ** 2)), k = r > tope ? 1 + (tope / r - 1) * cabe : 1
        v[0] *= k; v[2] = FONDO + (v[2] - FONDO) * k
        if (y > alto - .06) v[1] = (alto - .06 - CRANEO) * cy + CRANEO
      })
    } else piezas[nombre] = nombre.startsWith('arm_') && manga ? tinta(p, manga) : p
  }
  const ancho = ensancha(hombros), cabeza = (v: [number, number, number]) => { v[0] *= cx; v[1] = (v[1] - CRANEO) * cy + CRANEO; v[2] = (v[2] - FONDO) * cz + FONDO }
  empieza(gorro, 'hat').forEach((p, i) => { piezas[`hat${i}`] = mueve(p, cabeza) })
  empieza(joya, 'joya').forEach((p, i) => { piezas[`hatJoya${i}`] = mueve(p, cabeza) })
  const pon = (que: readonly Pieza[], nombre: string, saca?: (v: [number, number, number]) => void) => que.forEach((p, i) => { piezas[`cloth${nombre}${i}`] = mueve(p, (v) => { saca?.(v); ancho(v) }) })
  pon(dentro, 'Camisa')
  if (lisa) {
    const base = contorno(empieza(lisa, 'shirt')), debajo = conserva ? contorno(propia.map((n) => suyo[n]), hombros) : contorno(dentro), chaq = empieza(chaqueta, 'jacket')
    const saca = encima(debajo, base); pon(chaq, 'Encima', saca)
    const todo = chaq.length ? encima(contorno(chaq.map((p) => mueve(p, saca))).map((r, i) => Math.max(r, debajo[i])), base) : saca
    pon(empieza(complemento, 'accessory'), 'Complemento', complemento?.meta.bajo ? saca : todo); pon(empieza(joya, 'jewel'), 'Joya', todo)
  }
  if (pantalon) piezas.legs = mueve(o.trousers ? pantalon.piezas.legs : tine(pantalon.piezas.legs, (o.outfit && PIERNA[o.outfit]) || cuerpo.pierna || PROPIA), ancho)
  return { meta: { ...quien.meta, tocado: gorro ? (gorro.meta.paja ? 'straw' : null) : quien.meta.tocado }, piezas }
}
/** Tiñe una prenda blanca. */
function pinta(p: Pieza, color: string): Pieza { const c = mezcla(color, 1 / 248), C = p.C.slice(); for (let i = 0; i < p.n; i++) for (let e = 0; e < 3; e++) C[i * 4 + e] = Math.min(255, C[i * 4 + e] * c[e]); return { ...p, C } }
