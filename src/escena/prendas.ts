import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { outline, softRamp } from './materiales'

/** Lo que un vecino se pone o lleva en las manos. Se cuelga de un hueso y se mueve con él. */
export type Prenda =
  | 'paja' | 'corona' | 'navideno' | 'lana' | 'lana-azul' | 'cabezudo' | 'cabezuda'
  | 'bufanda' | 'bufanda-verde' | 'panuelo' | 'banda' | 'medalla'
  | 'vara' | 'palo' | 'hoz' | 'cesta' | 'bandera' | 'ramo' | 'puntero'
  | 'flauta' | 'tamboril' | 'baqueta' | 'acordeon' | 'zambomba' | 'pandereta'

type Trio = [number, number, number]
type Parte = [T.BufferGeometry, string, Trio?, Trio?, Trio?]
/** Huesos de `vecino.ts` que se usan: el torso, la cabeza y los dos antebrazos. */
const TORSO = 0, CABEZA = 5, IZQ = 8, DER = 9
/** Centro de la cabeza y de las manos, desde su hueso. */
const CX: Trio = [0, .93, .07], MANO: Trio = [0, -.80, .05]

/** Une las partes en una sola malla con su color por vértice. */
function une(partes: Parte[]) {
  const c = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler()
  return mergeGeometries(partes.map(([g, color, pos = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1]]) => {
    const o = g.index ? g.toNonIndexed() : g.clone(), n = o.attributes.position.count, col = new Float32Array(n * 3)
    for (const k of Object.keys(o.attributes)) if (k !== 'position' && k !== 'normal') o.deleteAttribute(k)
    c.set(color); for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3)
    o.setAttribute('color', new T.BufferAttribute(col, 3))
    return o.applyMatrix4(m.compose(new T.Vector3(...pos), q.setFromEuler(e.set(...rot)), new T.Vector3(...s)))
  }))
}
const torno = (pts: [number, number][], n = 22) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n)
const bola = (r: number, n = 12) => new T.SphereGeometry(r, n, Math.ceil(n * .7)), vara = (r: number, l: number, r2 = r) => new T.CylinderGeometry(r, r2, l, 8), aro = (r: number, t: number, n = 22) => new T.TorusGeometry(r, t, 8, n)
const sube = ([x, y, z]: Trio, dy: number, dz = 0): Trio => [x, y + dy, z + dz]
const sobe = (dy: number, ps: Parte[]): Parte[] => ps.map(([g, c, p = [0, 0, 0], ...r]) => [g, c, sube(p, dy), ...r])
const FLORES = ['#f4d9e2', '#e8697c', '#fbf3df', '#f0c64a', '#c98fd0']
const ronda = (n: number, f: (a: number, i: number) => Parte): Parte[] => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i))

const gorro = (base: string, vuelta: string, punta: Parte[]): Parte[] => [[torno([[.80, 0], [.82, .24], [.73, .56], [.47, .80], [.01, .90]]), base, sube(CX, .20, -.08), [-.16, 0, 0]], [aro(.79, .11), vuelta, sube(CX, .27, -.05), [Math.PI / 2 - .16, 0, 0]], ...punta]
const bufanda = (c: string): Parte[] => [[aro(.37, .125), c, [0, 1.36, -.02], [Math.PI / 2 + .12, 0, 0], [1, .92, 1]], [new T.BoxGeometry(.24, .85, .10), c, [.16, .92, .58], [-.10, 0, .08]], [new T.BoxGeometry(.24, .05, .11), '#f2e8d4', [.20, .58, .62], [-.10, 0, .08]]]
/** Cabezudo de cartón: cara grande, nariz y sonrisa pintada. */
const cabezudo = (pelo: string, tocado: Parte[], mofletes: string): Parte[] => [
  [bola(1.22, 22), '#eebb95', [0, 1.05, .10], [0, 0, 0], [1, 1.10, .96]], [bola(1.27, 20), pelo, [0, 1.22, -.16], [0, 0, 0], [1.02, 1.06, .92]],
  [bola(.25), '#dd8f6c', [0, .95, 1.30], [0, 0, 0], [1, 1.15, .9]], ...[-1, 1].flatMap((s): Parte[] => [[bola(.20), '#fffaf0', [s * .42, 1.32, 1.08], [0, s * .3, 0], [1, 1.15, .5]], [bola(.09), '#2a1710', [s * .40, 1.30, 1.20]], [bola(.26), mofletes, [s * .68, .82, .92], [0, s * .6, 0], [1, .9, .45]], [new T.BoxGeometry(.38, .09, .10), '#2a1710', [s * .42, 1.66, 1.08], [0, s * .35, -s * .16]], [bola(.22), '#eebb95', [s * 1.22, 1.06, .0], [0, 0, 0], [.6, 1.1, .9]]]),
  [new T.TorusGeometry(.46, .07, 6, 16, Math.PI), '#9c2a22', [0, .76, 1.14], [-.15, 0, Math.PI]], ...tocado,
]

const HECHAS: Record<Prenda, () => [number, Parte[]]> = {
  paja: () => [CABEZA, [[torno([[1.16, -.04], [1.18, .0], [.78, .07], [.70, .12], [.66, .46], [.50, .56], [.01, .58]], 26), '#dcb765', sube(CX, .36, -.06), [-.18, 0, 0]], [aro(.72, .055), '#a8402c', sube(CX, .47, -.06), [Math.PI / 2 - .18, 0, 0]]]],
  corona: () => [CABEZA, [[aro(.73, .05), '#5d8a45', sube(CX, .36, -.02), [Math.PI / 2 - .2, 0, 0]], ...ronda(13, (a, i) => [bola(.13 + (i % 3) * .025, 8), FLORES[i % 5], sube([Math.sin(a) * .74, CX[1], CX[2] + Math.cos(a) * .74], .37 + Math.cos(a) * .15)])]],
  navideno: () => [CABEZA, gorro('#c2302a', '#fbf5ea', [[torno([[.50, 0], [.34, .34], [.16, .62], [.01, .70]]), '#c2302a', sube(CX, .76, -.16), [-.5, 0, -.5]], [bola(.16), '#fbf5ea', sube([.34, CX[1], CX[2]], 1.34, -.46)]])],
  lana: () => [CABEZA, gorro('#b5452f', '#e9d9b8', [[bola(.18), '#e9d9b8', sube(CX, 1.04, -.18)]])],
  'lana-azul': () => [CABEZA, gorro('#3f6688', '#dfe6e4', [[bola(.18), '#dfe6e4', sube(CX, 1.04, -.18)]])],
  cabezudo: () => [CABEZA, cabezudo('#3a2a20', [[torno([[1.34, 0], [1.38, .08], [1.16, .36], [.6, .52], [.01, .54]], 26), '#2f4a6a', [0, 1.98, -.06], [-.12, 0, .06]], [bola(.12), '#2f4a6a', [0, 2.58, -.1]]], '#e2705a')],
  cabezuda: () => [CABEZA, cabezudo('#8a3f22', [[bola(.52, 16), '#8a3f22', [0, 2.42, -.35]], [aro(.44, .09), '#e8c04a', [0, 2.12, -.30], [Math.PI / 2 - .2, 0, 0]], ...[-1, 1].map((s): Parte => [aro(.20, .05, 16), '#e8c04a', [s * 1.28, .62, .05], [0, Math.PI / 2, 0]])], '#ee7f86')],
  bufanda: () => [TORSO, bufanda('#b5452f')],
  'bufanda-verde': () => [TORSO, bufanda('#4f7a5a')],
  panuelo: () => [TORSO, [[aro(.38, .075), '#c43a30', [0, 1.34, -.02], [Math.PI / 2 + .12, 0, 0]], [new T.ConeGeometry(.34, .50, 3), '#c43a30', [0, 1.06, .50], [Math.PI - .20, 0, 0], [1, 1, .22]]]],
  banda: () => [TORSO, [[new T.CylinderGeometry(.80, .80, .24, 30, 1, true), '#c43a30', [0, .72, .02], [.02, 0, .80], [1, 1, .74]], [new T.CylinderGeometry(.81, .81, .06, 30, 1, true), '#f0c64a', [0, .72, .02], [.02, 0, .80], [1, 1, .74]]]],
  medalla: () => [TORSO, [[aro(.40, .035), '#c43a30', [0, 1.14, .22], [.95, 0, 0], [1, 1.25, 1]], [new T.CylinderGeometry(.15, .15, .06, 18), '#e9bd45', [0, .74, .62], [Math.PI / 2 - .1, 0, 0]]]],
  vara: () => [DER, [[vara(.045, 3.3), '#5a3420', sube(MANO, 0, -.25), [Math.PI / 2, 0, 0]], [bola(.12), '#e9bd45', sube(MANO, 0, 1.44)], [vara(.06, .3), '#e9bd45', sube(MANO, 0, 1.22), [Math.PI / 2, 0, 0]], [new T.ConeGeometry(.09, .34, 8), '#c43a30', sube(MANO, .10, .86), [Math.PI / 2, 0, 0]]]],
  palo: () => [DER, [[vara(.035, 6.0, .06), '#9a7548', sube(MANO, -1.9, 0)]]],
  hoz: () => [DER, [[vara(.06, .5), '#7a4a2a', MANO, [Math.PI / 2, 0, 0]], [new T.TorusGeometry(.56, .065, 6, 18, Math.PI * 1.15), '#dfe4e6', sube(MANO, -.42, -.24), [0, Math.PI / 2, 1.5], [1, 1, .6]]]],
  cesta: () => [IZQ, [[torno([[.01, 0], [.36, 0], [.50, .42], [.53, .46], [.46, .44], [.34, .08]], 18), '#b98a4e', sube(MANO, .02, -.78), [Math.PI / 2, 0, 0]], [new T.TorusGeometry(.44, .04, 6, 18, Math.PI), '#9a6f3a', sube(MANO, .02, -.34), [Math.PI / 2, 0, 0], [1, .9, 1]], ...ronda(9, (a, i): Parte => [bola(.13, 8), FLORES[i % 5], [Math.sin(a) * .26, MANO[1] + Math.cos(a) * .26, MANO[2] - .36]])]],
  bandera: () => [DER, [[vara(.045, 4.2), '#7a4a2a', sube(MANO, 0, 1.0), [Math.PI / 2, 0, 0]], [bola(.10), '#e9bd45', sube(MANO, 0, 3.12)], [new T.BoxGeometry(1.5, .03, .42), '#8c2f3a', [-.78, MANO[1], 2.78]], [new T.BoxGeometry(1.5, .03, .30), '#fbf3df', [-.78, MANO[1], 2.44]], [new T.BoxGeometry(1.5, .03, .42), '#8c2f3a', [-.78, MANO[1], 2.10]]]],
  ramo: () => [TORSO, sobe(.14, [[new T.ConeGeometry(.16, .6, 10), '#e9efe2', [0, .30, .98], [Math.PI + .35, 0, 0]], ...ronda(9, (a, i): Parte => [bola(.16, 8), ['#fbf3ee', '#f2b9c6', '#fbf3df'][i % 3], [Math.sin(a) * .22, .64 + Math.cos(a) * .12, .98 + Math.cos(a) * .12]]), [bola(.20, 10), '#f2b9c6', [0, .74, 1.02]], ...ronda(6, (a): Parte => [bola(.12, 6), '#6f9a5a', [Math.sin(a) * .34, .54, .98 + Math.cos(a) * .2]])])],
  puntero: () => [DER, [[vara(.035, 2.6, .05), '#8a6a45', sube(MANO, -1.0, 0)]]],
  flauta: () => [IZQ, [[vara(.055, 1.15, .07), '#8a5a30', sube(MANO, .18, .30), [1.12, 0, 0]]]],
  tamboril: () => [TORSO, [[new T.CylinderGeometry(.50, .50, .62, 24), '#b5452f', [.30, .28, .92], [.42, 0, -.16]], [new T.CylinderGeometry(.52, .52, .08, 24), '#e9d9b8', [.35, .56, 1.04], [.42, 0, -.16]], [new T.CylinderGeometry(.46, .46, .05, 24), '#fbf3df', [.36, .60, 1.06], [.42, 0, -.16]], [new T.CylinderGeometry(.52, .52, .08, 24), '#e9d9b8', [.25, .0, .80], [.42, 0, -.16]]]],
  baqueta: () => [DER, [[vara(.035, .95), '#e0c08a', sube(MANO, -.32, .06), [.15, 0, 0]], [bola(.07, 8), '#e0c08a', sube(MANO, -.80, -.01)]]],
  acordeon: () => [TORSO, [...ronda(7, (_, i): Parte => [new T.BoxGeometry(.09, .78 - (i % 2) * .08, .44 - (i % 2) * .05), i % 2 ? '#3a2018' : '#c43a30', [-.30 + i * .10, .72, .84]]), [new T.BoxGeometry(.26, .88, .50), '#7a1f24', [.48, .72, .84]], [new T.BoxGeometry(.26, .88, .50), '#7a1f24', [-.48, .72, .84]], [new T.BoxGeometry(.05, .70, .24), '#fbf3df', [-.60, .72, 1.0]]]],
  zambomba: () => [TORSO, [[torno([[.01, 0], [.30, 0], [.34, .1], [.46, .42], [.40, .72], [.44, .80], [.01, .82]]), '#b8693c', [0, -.05, .98], [-.10, 0, 0]], [aro(.43, .05), '#fbf3df', [0, .70, .90], [Math.PI / 2 - .1, 0, 0]], [vara(.03, 1.0), '#d9c08a', [0, 1.2, .86], [-.10, 0, 0]]]],
  pandereta: () => [IZQ, [[new T.CylinderGeometry(.42, .42, .14, 22), '#c98a4a', sube(MANO, -.16, .34), [.3, 0, 0]], [new T.CylinderGeometry(.38, .38, .16, 22), '#fbf3df', sube(MANO, -.16, .34), [.3, 0, 0]], ...ronda(6, (a): Parte => [bola(.07, 8), '#e9bd45', [Math.sin(a) * .42, MANO[1] - .16 + Math.cos(a) * .13 - .1 * Math.cos(a), MANO[2] + .34 + Math.cos(a) * .42]])]],
}
const MAT = new T.MeshToonMaterial({ vertexColors: true, gradientMap: softRamp, side: T.DoubleSide }), TINTA = outline(.022)
const geos = new Map<Prenda, { hueso: number; g: T.BufferGeometry }>()

export function prenda(p: Prenda): { hueso: number; obj: T.Object3D } {
  let q = geos.get(p); if (!q) { const [hueso, partes] = HECHAS[p](); q = { hueso, g: une(partes) }; geos.set(p, q) }
  const obj = new T.Group(); obj.add(new T.Mesh(q.g, MAT), new T.Mesh(q.g, TINTA)); return { hueso: q.hueso, obj }
}
