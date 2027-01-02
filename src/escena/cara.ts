import { BROWS, EARS, EYES, FACES, MOUTHS, NOSES } from '../profile/traits'
import { mueve, type Pieza } from './malla'

/** Moldea una cara ya hecha: mueve los puntos de la malla y hace a medida cejas, boca y marcas. Así cada rasgo vale para cualquier cabeza y no hay que modelar cada combinación. */
export type V3 = [number, number, number]
export type RGB = [number, number, number]
type Campo = (v: V3) => void
/** Centro de cada ojo con su radio, y centro de la boca. Salen de la ficha del modelo. */
export interface Puntos { eye: [number, number, number, number]; mouth: V3 }

export const paso = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
const campana = (x: number, ancho: number) => Math.exp(-((x / ancho) ** 2))

/** Posiciones de una pieza en unidades del modelo. */
function puntos({ n, P, q }: Pieza): Float32Array { const v = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) v[i] = (P[i] / 4095) * q; return v }

/** Normales de la propia malla, sin las del modelo. */
function caras(v: Float32Array, I: Uint16Array): Float32Array {
  const g = new Float32Array(v.length)
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2]
    const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx
    for (const k of [a, b, c]) { g[k] += x; g[k + 1] += y; g[k + 2] += z }
  }
  for (let i = 0; i < g.length; i += 3) { const l = Math.hypot(g[i], g[i + 1], g[i + 2]) || 1; g[i] /= l; g[i + 1] /= l; g[i + 2] /= l }
  return g
}
/** Mueve una pieza y gira sus normales lo mismo que ha girado la malla, así que conserva el detalle del modelo. */
export function moldea(p: Pieza, campos: readonly Campo[]): Pieza {
  if (!campos.length) return p
  const antes = caras(puntos(p), p.I), m = mueve(p, (v) => { for (const f of campos) f(v) }), luego = caras(puntos(m), p.I), N = new Int8Array(p.n * 3)
  for (let i = 0; i < p.n * 3; i += 3) {
    const x = p.N[i] / 63 + luego[i] - antes[i], y = p.N[i + 1] / 63 + luego[i + 1] - antes[i + 1], z = p.N[i + 2] / 63 + luego[i + 2] - antes[i + 2], l = Math.hypot(x, y, z) || 1
    N[i] = Math.round((x / l) * 63); N[i + 1] = Math.round((y / l) * 63); N[i + 2] = Math.round((z / l) * 63)
  }
  return { ...m, N }
}

/** La piel vista de frente: a qué profundidad está cada punto de la cara. */
export function superficie(piel: Pieza): (x: number, y: number) => number {
  const v = puntos(piel), I = piel.I, T: number[] = []
  for (let t = 0; t < I.length; t += 3) if (Math.max(v[I[t] * 3 + 2], v[I[t + 1] * 3 + 2], v[I[t + 2] * 3 + 2]) > .1) T.push(I[t] * 3, I[t + 1] * 3, I[t + 2] * 3)
  return (x, y) => {
    let z = -Infinity
    for (let t = 0; t < T.length; t += 3) {
      const a = T[t], b = T[t + 1], c = T[t + 2], x0 = v[a] - x, y0 = v[a + 1] - y, x1 = v[b] - x, y1 = v[b + 1] - y, x2 = v[c] - x, y2 = v[c + 1] - y
      const wa = x1 * y2 - x2 * y1, wb = x2 * y0 - x0 * y2, wc = x0 * y1 - x1 * y0, s = wa + wb + wc
      if (s && wa * s >= 0 && wb * s >= 0 && wc * s >= 0) z = Math.max(z, (wa * v[a + 2] + wb * v[b + 2] + wc * v[c + 2]) / s)
    }
    return z > -Infinity ? z : .5
  }
}

const NIVELES = [.6, -.3, -.6, -.9]
/** Forma de la cara. `craneo`: media anchura del cráneo de quien la lleva. Mueve también pelo, barba y sombrero, para que sigan encajando. */
export function molde(piel: Pieza, craneo: number, { anchos, largo }: (typeof FACES)[keyof typeof FACES]): Campo {
  const v = puntos(piel), mide = NIVELES.map((y) => { let a = .1; for (let i = 0; i < v.length; i += 3) if (v[i + 2] > .12 && Math.abs(v[i + 1] - y) < .06) a = Math.max(a, Math.abs(v[i])); return a })
  const k = NIVELES.map((_, i) => (anchos[i] * craneo) / mide[i]), ys = [1.25, NIVELES[0], .1, ...NIVELES.slice(1), -1.5], ks = [1 + (k[0] - 1) * .4, k[0], 1 + (k[0] + k[1] - 2) * .35, k[1], k[2], k[3], 1]
  const ancho = (y: number) => { if (y >= ys[0]) return ks[0]; const i = ys.findIndex((b) => y > b); return i < 0 ? 1 : ks[i] + (ks[i - 1] - ks[i]) * paso(ys[i], ys[i - 1], y) }
  const ARRIBA = -.1, ABAJO = -1.1
  return (p) => {
    // Por detrás y en el cuello no se toca: ahí sigue la ropa.
    const w = Math.max(paso(-.35, .2, p[2]), paso(-.35, .1, p[1])); p[0] *= 1 + (ancho(p[1]) - 1) * w
    if (p[1] < ARRIBA) p[1] += (Math.max(p[1], ABAJO) - ARRIBA) * (largo - 1) * w * paso(-1.75, ABAJO, p[1])
  }
}

/** Agranda o encoge las cuencas. */
export const cuencas = ([ex, ey, ez, er]: Puntos['eye'], { talla }: (typeof EYES)[keyof typeof EYES]): Campo => (p) => {
  const s = p[0] < 0 ? -1 : 1, x = p[0] * s - ex, y = p[1] - ey, z = p[2] - ez, k = (talla - 1) * paso(2.0, 1.15, Math.hypot(x, y, z) / er)
  p[0] += s * x * k; p[1] += y * k; p[2] += z * k
}

export function nariz(frente: (x: number, y: number) => number, { eye: [, ey], mouth }: Puntos, forma: (typeof NOSES)[keyof typeof NOSES]): Campo {
  const { ancho, sale, sube = 0, lomo = 0, puente = 1 } = { sube: 0, lomo: 0, puente: 1, ...forma }
  let ty = ey - .36, tz = 0
  for (let y = ey - .15; y > mouth[1] + .12; y -= .02) { const z = frente(0, y); if (z > tz) { tz = z; ty = y } }
  // Tal como es ahora: hasta dónde sobresale y dónde acaba por los lados.
  const base = mouth[2], alto = tz - base; let lado = .08; while (lado < .32 && frente(lado, ty) > base + alto * .5) lado += .01
  const kx = ancho / lado, kz = sale / alto
  return (p) => {
    const [x, y, z] = p, r = paso(.44, .24, Math.abs(x)) * paso(mouth[1] + .07, ty - .13, y) * paso(ey + .30, ey - .02, y) * paso(base - .06, base + .10, z)
    if (!r) return
    const baja = paso(ey + .05, ty + .05, y), punta = campana(y - ty, .20) * paso(base, tz, z)
    p[0] = x * (1 + r * (puente - 1 + (kx - puente) * baja))
    p[2] = z + r * (Math.max(0, z - base) * (kz - 1) * baja + lomo * campana(y - ty - .21, .12) * campana(x, .14))
    p[1] = y + r * punta * sube
  }
}

export function orejas(craneo: number, { talla, abre }: (typeof EARS)[keyof typeof EARS]): Campo {
  const c: V3 = [craneo * .95, -.06, -.02]
  return (p) => {
    const s = p[0] < 0 ? -1 : 1, x = p[0] * s, w = paso(craneo * .93, craneo * 1.02, x) * paso(.46, .30, Math.hypot(p[1] - c[1], p[2] - c[2]))
    if (!w) return
    p[0] = s * (x + w * ((x - c[0]) * (talla - 1) + abre * paso(.16, -.16, p[2]))); p[1] += w * (p[1] - c[1]) * (talla - 1); p[2] += w * (p[2] - c[2]) * (talla - 1)
  }
}

/** Curva suave que pasa por los puntos. */
function curva(pts: readonly V3[], t: number): V3 {
  const u = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i, p = (k: number) => pts[Math.min(pts.length - 1, Math.max(0, k))]
  return [0, 1, 2].map((e) => { const [a, b, c, d] = [p(i - 1)[e], p(i)[e], p(i + 1)[e], p(i + 2)[e]]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))) }) as V3
}
function pieza(v: number[], n: number[], c: number[], I: number[]): Pieza {
  const q = Math.max(...v.map(Math.abs), 1e-6), g = v.length / 3, C = new Uint8Array(g * 4).fill(255)
  for (let i = 0; i < g; i++) for (let e = 0; e < 3; e++) C[i * 4 + e] = Math.min(255, Math.max(0, Math.round(c[i * 3 + e])))
  return { q, n: g, P: Int16Array.from(v, (x) => Math.round((x / q) * 4095)), N: Int8Array.from(n, (x) => Math.round(x * 63)), C, I: Uint16Array.from(I) }
}
export function une(...ps: Pieza[]): Pieza {
  const v: number[] = [], n: number[] = [], c: number[] = [], I: number[] = []
  for (const p of ps) { const o = v.length / 3; v.push(...puntos(p)); for (let i = 0; i < p.n; i++) for (let e = 0; e < 3; e++) { n.push(p.N[i * 3 + e] / 63); c.push(p.C[i * 4 + e]) } for (const i of p.I) I.push(i + o) }
  return pieza(v, n, c, I)
}
/** Cordón aplastado que sigue una curva pegado a la cara. `alto` y `fondo`, sus medios gruesos en cada punto del recorrido. */
function cordon(pts: readonly V3[], alto: (t: number) => number, fondo: (t: number) => number, color: (t: number, a: number) => RGB, tramos = 28, lados = 10): Pieza {
  const v: number[] = [], n: number[] = [], c: number[] = [], I: number[] = []
  for (let i = 0; i <= tramos; i++) {
    const t = i / tramos, o = curva(pts, t), a = curva(pts, Math.max(0, t - .02)), b = curva(pts, Math.min(1, t + .02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = -(b[1] - a[1]) / l, uy = (b[0] - a[0]) / l, h = alto(t), d = fondo(t), lado = uy < 0 ? -1 : 1
    for (let j = 0; j < lados; j++) {
      const w = (j / lados) * Math.PI * 2, s = Math.sin(w) * lado, k = Math.cos(w); v.push(o[0] + ux * s * h, o[1] + uy * s * h, o[2] + k * d)
      const nx = ux * s * d, ny = uy * s * d, nz = k * h, m = Math.hypot(nx, ny, nz) || 1; n.push(nx / m, ny / m, nz / m); c.push(...color(t, w))
      // El recorrido puede ir a derecha o a izquierda: los triángulos miran siempre hacia fuera.
      if (i < tramos) { const x = i * lados + j, y = i * lados + (j + 1) % lados; if (b[0] < a[0]) I.push(x, y, x + lados, y, y + lados, x + lados); else I.push(x, x + lados, y, y, x + lados, y + lados) }
    }
  }
  return pieza(v, n, c, I)
}
const por = (c: RGB, k: number): RGB => c.map((x) => x * k) as RGB
const ahusa = (t: number, a: number, b: number) => (.35 + .65 * paso(0, a, t)) * (.12 + .88 * paso(1, b, t))

/** Una ceja, pelo a pelo en su borde. `lado`: 1 la derecha del personaje en pantalla, -1 la otra. */
export function ceja(frente: (x: number, y: number) => number, [ex, ey, , er]: Puntos['eye'], forma: (typeof BROWS)[keyof typeof BROWS], lado: 1 | -1, color: RGB): Pieza {
  const { alto: [a, b, c], grosor } = forma, junta = 'junta' in forma, y = ey + er * 1.30, xs = [junta ? .0 : ex - .20, ex - .10, ex + .06, ex + .26], ys = [a, a + (b - a) * .55, b, c]
  const pts = xs.map((x, i) => [lado * x, y + ys[i], frente(lado * x, y + ys[i]) + .022] as V3)
  const pelo = (t: number, w: number) => Math.sin(t * 52 + Math.sin(w) * 3.2) * .7 + Math.sin(t * 91 + Math.sin(w) * 4) * .3
  return cordon(pts, (t) => grosor * (junta ? .8 + .2 * paso(0, .3, t) : 1) * (junta ? .12 + .88 * paso(1, .55, t) : ahusa(t, .22, .5)) * (1 + .035 * Math.sin(t * 52)), (t) => (.030 + grosor * .28) * (junta ? 1 : ahusa(t, .2, .6)), (t, w) => por(color, 1 + .20 * pelo(t, w)), 72, 10)
}

/** La boca cerrada, o abierta en sonrisa: la línea y los dos labios, con su luz ya puesta porque su material no la recibe. */
export function boca(frente: (x: number, y: number) => number, [, my]: V3, { ancho, sube, labios: [arriba, abajo] }: (typeof MOUTHS)[keyof typeof MOUTHS], labio: RGB, sonrie = false): Pieza {
  const w = ancho * (sonrie ? 1.18 : 1), up = sonrie ? Math.max(.10, sube + .07) : sube, linea = (d: (x: number) => number, sale: number) => Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1) * w, y = my + up * (x / w) ** 2 + d(x / w); return [x, y, frente(x, y) + sale] as V3 })
  const fin = (t: number) => Math.sqrt(Math.max(.02, 1 - (2 * t - 1) ** 2)), arco = (x: number) => arriba * (.75 - .55 * campana(x, .16) - .6 * x * x)
  return une(
    cordon(linea((x) => arco(x) + .004, .004), (t) => arriba * fin(t), (t) => (.014 + arriba * .35) * fin(t), (_, a) => por(labio, .86 + .08 * Math.sin(a))),
    cordon(linea((x) => -abajo * (.95 - .9 * x * x), .004), (t) => abajo * fin(t), (t) => (.016 + abajo * .42) * fin(t), (t, a) => por(labio, .98 + .08 * Math.sin(a) + .08 * campana(t - .42, .12) * paso(.2, .9, Math.cos(a)))),
    cordon(linea(() => 0, .016 + Math.max(arriba, abajo) * .42), (t) => .013 * (.5 + .5 * fin(t)), () => .014, () => [74, 23, 18]),
  )
}

/** Mancha redonda pegada a la piel. */
function mota(frente: (x: number, y: number) => number, x: number, y: number, r: number, color: RGB): Pieza {
  const v: number[] = [], n: number[] = [], c: number[] = [], I: number[] = [], z = (a: number, b: number) => frente(a, b) + .005, e = .03, nx = z(x - e, y) - z(x + e, y), ny = z(x, y - e) - z(x, y + e), l = Math.hypot(nx, ny, 2 * e)
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI * 2, px = i < 8 ? x + Math.cos(a) * r : x, py = i < 8 ? y + Math.sin(a) * r : y; v.push(px, py, z(px, py)); n.push(nx / l, ny / l, (2 * e) / l); c.push(...color); if (i < 8) I.push(8, i, (i + 1) % 8) }
  return pieza(v, n, c, I)
}
const PECAS = [[.13, -.17, .018], [.27, -.19, .024], [.37, -.25, .020], [.47, -.18, .024], [.55, -.27, .018], [.32, -.33, .018], [.44, -.35, .022], [.60, -.16, .016], [.23, -.28, .015]]
export const pecas = (frente: (x: number, y: number) => number, piel: RGB): Pieza => une(...[1, -1].flatMap((s) => PECAS.map(([x, y, r], i) => mota(frente, s * (x + (s < 0 ? Math.sin(i * 5) * .03 : 0)), y + (s < 0 ? Math.cos(i * 7) * .025 : 0), r, [piel[0] * .76, piel[1] * .58, piel[2] * .48]))))
export const lunar = (frente: (x: number, y: number) => number, [, my]: V3): Pieza => mota(frente, .36, my + .13, .030, [62, 36, 28])
