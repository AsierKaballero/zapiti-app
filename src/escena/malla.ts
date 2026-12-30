import * as T from 'three'

/** Una pieza del fichero: posiciones de 16 bits, normales y color de 8, y sus triángulos. */
interface Pieza { q: number; n: number; t: number; p: number; N: number; c: number; i: number }
export interface Modelo<M> { meta: M; piezas: Record<string, Pieza>; datos: ArrayBuffer; base: number }

const URLS = import.meta.glob<string>('./modelos/*.bin', { query: '?url', import: 'default', eager: true })
const cache = new Map<string, Promise<Modelo<unknown>>>()

/** Descarga un modelo una sola vez. El formato lo escribe `scripts/modelos/empaqueta.py`. */
export function cargaModelo<M>(nombre: string): Promise<Modelo<M>> {
  let p = cache.get(nombre)
  if (!p) {
    p = fetch(URLS[`./modelos/${nombre}.bin`]).then(async (r) => {
      if (!r.ok) throw new Error(`No se ha podido cargar ${nombre}`)
      const datos = await r.arrayBuffer()
      const largo = new Uint32Array(datos, 0, 1)[0]
      return { ...(JSON.parse(new TextDecoder().decode(new Uint8Array(datos, 4, largo))) as { meta: M; piezas: Record<string, Pieza> }), datos, base: 4 + largo }
    })
    // Si falla la red, la próxima partida lo vuelve a intentar.
    p.catch(() => cache.delete(nombre))
    cache.set(nombre, p)
  }
  return p as Promise<Modelo<M>>
}

/** Posición, normal y triángulos. El color va aparte porque cada uso lo interpreta a su manera. */
export function geometria(m: Modelo<unknown>, nombre: string): { g: T.BufferGeometry; color: Uint8Array; n: number } {
  const o = m.piezas[nombre]
  const g = new T.BufferGeometry()
  const p = new Int16Array(m.datos, m.base + o.p, o.n * 4)
  const N = new Int8Array(m.datos, m.base + o.N, o.n * 4)
  const pos = new Float32Array(o.n * 3)
  const nor = new Int8Array(o.n * 3)
  for (let i = 0; i < o.n; i++) for (let k = 0; k < 3; k++) { pos[i * 3 + k] = (p[i * 4 + k] / 32767) * o.q; nor[i * 3 + k] = N[i * 4 + k] }
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.BufferAttribute(nor, 3, true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(m.datos, m.base + o.i, o.t), 1))
  return { g, color: new Uint8Array(m.datos, m.base + o.c, o.n * 4), n: o.n }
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
