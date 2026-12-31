import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { detail, outline, softRamp } from './materiales'

const palo = (a: [number, number, number], b: [number, number, number], r: number) => {
  const p = new T.Vector3(...a), q = new T.Vector3(...b), d = q.clone().sub(p)
  return new T.CylinderGeometry(r * .92, r, d.length(), 10).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())).translate(...p.add(q).multiplyScalar(.5).toArray())
}

/** Silla de enea: patas torneadas, respaldo de travesaños y asiento trenzado. `suelo` es la altura del suelo respecto al personaje. */
export function silla(suelo: number): T.Group {
  const g = new T.Group(), Y = -4.42, X = .98, D = .82, tinta = outline(.02)
  const tabla = (y: number, h: number) => new T.BoxGeometry(X * 2, h, .11, 6, 1, 1).translate(0, y, 0).applyMatrix4(new T.Matrix4().makeTranslation(0, 0, -D - .15 - (y - Y) * .06))
  const madera = mergeGeometries([
    palo([X, suelo, -D], [X, Y, -D], .10), palo([-X, suelo, -D], [-X, Y, -D], .10), palo([X, Y, -D], [X, -1.42, -D - .32], .10), palo([-X, Y, -D], [-X, -1.42, -D - .32], .10),
    palo([X * 1.04, suelo, D], [X * 1.04, Y + .1, D], .11), palo([-X * 1.04, suelo, D], [-X * 1.04, Y + .1, D], .11),
    palo([-X, suelo + .9, D], [X, suelo + .9, D], .06), palo([X, suelo + .7, -D], [X, suelo + .7, D], .06), palo([-X, suelo + .7, -D], [-X, suelo + .7, D], .06),
    ...[X, -X].map((x) => new T.SphereGeometry(.15, 12, 8).translate(x, -1.34, -D - .33)),
    tabla(-1.72, .34), tabla(-2.40, .26), tabla(-3.05, .26),
  ].map((q) => q.toNonIndexed()))
  const enea = new T.BoxGeometry(X * 2 + .1, .2, D * 2 + .1).translate(0, Y, 0)
  const mat = (color: number, clase: 'wood' | 'straw') => detail(new T.MeshToonMaterial({ color, gradientMap: softRamp }), clase, { ao: false, bump: 1, rim: .15 })
  for (const [q, m] of [[madera, mat(0x8a5230, 'wood')], [enea, mat(0xd8b56a, 'straw')]] as const) { const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; o.add(new T.Mesh(q, tinta)); g.add(o) }
  return g
}
