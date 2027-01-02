import * as T from 'three'

/** Una pieza ya descomprimida. */
export interface Pieza { q: number; n: number; P: Int16Array; N: Int8Array; C: Uint8Array; I: Uint16Array; X?: Uint8Array }
export interface Modelo<M> { meta: M; piezas: Record<string, Pieza> }

const URLS = import.meta.glob<string>('./modelos/*.bin', { query: '?url', import: 'default', eager: true })
const cache = new Map<string, Promise<Modelo<unknown>>>()

/** Descarga un modelo una sola vez. El formato lo escribe `scripts/modelos/empaqueta.py`. */
export function cargaModelo<M>(nombre: string, url = URLS[`./modelos/${nombre}.bin`]): Promise<Modelo<M>> {
  let p = cache.get(nombre)
  if (!p) {
    p = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(`No se ha podido cargar ${nombre}`)
      // GitHub Pages no comprime estos ficheros: ya vienen comprimidos y se abren aquí.
      return abre(await new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
    })
    // Si falla la red, la próxima partida lo vuelve a intentar.
    p.catch(() => cache.delete(nombre))
    cache.set(nombre, p)
  }
  return p as Promise<Modelo<M>>
}

/** Deshace el formato de `scripts/modelos/empaqueta.py`: diferencias entre vértices, por planos de bytes. */
function abre(datos: ArrayBuffer): Modelo<unknown> {
  const b = new Uint8Array(datos), largo = new DataView(datos).getUint32(0, true)
  const cab = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + largo))) as { meta: unknown; piezas: Record<string, { q: number; n: number; t: number; x?: number }> }
  const piezas: Record<string, Pieza> = {}
  let o = 4 + largo
  for (const [k, { q, n, t, x }] of Object.entries(cab.piezas)) {
    const P = new Int16Array(n * 3), N = new Int8Array(n * 3), C = new Uint8Array(n * 4), I = new Uint16Array(t)
    for (let e = 0; e < 3; e++, o += n * 2) for (let i = 0, v = 0; i < n; i++) P[i * 3 + e] = v += ((b[o + i] | (b[o + n + i] << 8)) << 16) >> 16
    for (let e = 0; e < 3; e++, o += n) for (let i = 0, v = 0; i < n; i++) N[i * 3 + e] = v = ((v + b[o + i]) << 24) >> 24
    for (let e = 0; e < 4; e++, o += n) for (let i = 0, v = 0; i < n; i++) C[i * 4 + e] = v = (v + b[o + i]) & 255
    for (let i = 0, tope = 0; i < t; i++) { const v = tope - (b[o + i] | (b[o + t + i] << 8)); I[i] = v; if (v === tope) tope++ }
    o += t * 2
    // Solo los vecinos llevan esqueleto: huesos, peso y material de cada vértice.
    const X = x ? new Uint8Array(n * x) : undefined
    if (X && x) for (let e = 0; e < x; e++, o += n) for (let i = 0, v = 0; i < n; i++) X[i * x + e] = v = (v + b[o + i]) & 255
    piezas[k] = { q, n, P, N, C, I, X }
  }
  return { meta: cab.meta, piezas }
}

/** Posición, normal y triángulos. El color va aparte porque cada uso lo interpreta a su manera. */
export function geometria(m: Modelo<unknown>, nombre: string): { g: T.BufferGeometry; color: Uint8Array; n: number } {
  const { q, n, P, N, C, I } = m.piezas[nombre], g = new T.BufferGeometry(), pos = new Float32Array(n * 3), nor = new Int8Array(n * 3)
  for (let i = 0; i < n * 3; i++) { pos[i] = (P[i] / 4095) * q; nor[i] = N[i] * 2 }
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.BufferAttribute(nor, 3, true))
  g.setIndex(new T.BufferAttribute(I.slice(), 1))
  return { g, color: C, n }
}

/** Una pieza con su color y su sombra propia como atributos, que es como la quieren los materiales de la ropa. */
export function conColor(m: Modelo<unknown>, nombre: string): T.BufferGeometry {
  const { g, color, n } = geometria(m, nombre), col = new Float32Array(n * 3), ao = new Float32Array(n), k = new T.Color()
  for (let i = 0; i < n; i++) { k.setRGB(color[i * 4] / 255, color[i * 4 + 1] / 255, color[i * 4 + 2] / 255, T.SRGBColorSpace); col.set([k.r, k.g, k.b], i * 3); ao[i] = color[i * 4 + 3] / 255 }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('ao', new T.BufferAttribute(ao, 1)); g.computeBoundingSphere(); return g
}

/** Una varias piezas del mismo material para dibujarlas de una vez. */
export function junta(gs: T.BufferGeometry[]): T.BufferGeometry {
  const total = gs.reduce((s, g) => s + g.attributes.position.count, 0)
  const out = new T.BufferGeometry()
  const idx: number[] = []
  for (const k of ['position', 'normal', 'color', 'ao']) {
    const size = gs[0].attributes[k].itemSize
    const f = new Float32Array(total * size)
    let o = 0
    for (const g of gs) { const a = g.attributes[k]; for (let i = 0; i < a.count; i++) for (let j = 0; j < size; j++) f[(o + i) * size + j] = a.getComponent(i, j); o += a.count }
    out.setAttribute(k, new T.BufferAttribute(f, size))
  }
  let o = 0
  for (const g of gs) { for (const i of g.index!.array) idx.push(i + o); o += g.attributes.position.count }
  out.setIndex(idx)
  out.computeBoundingSphere()
  return out
}

/** La misma pieza con cada punto movido. */
export function mueve(p: Pieza, f: (v: [number, number, number]) => void): Pieza {
  const v = new Float32Array(p.n * 3), x: [number, number, number] = [0, 0, 0]
  let q = 1e-6
  for (let i = 0; i < p.n; i++) {
    for (let e = 0; e < 3; e++) x[e] = (p.P[i * 3 + e] / 4095) * p.q
    f(x); v.set(x, i * 3); q = Math.max(q, Math.abs(x[0]), Math.abs(x[1]), Math.abs(x[2]))
  }
  return { ...p, q, P: Int16Array.from(v, (n) => Math.round((n / q) * 4095)) }
}
