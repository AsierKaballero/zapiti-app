import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Seat } from '../engine'
import type { TreatId } from '../table'
import { detail, outline, softRamp, type Clase } from './materiales'

/** Dónde se deja lo convidado, delante de cada uno y sin tapar las cartas: x y z sobre el tapete. */
export const SITIO_CONVITE: Record<Seat, [number, number]> = { 0: [1.62, 3.75], 1: [1.78, -.62], 2: [1.02, -1.95], 3: [-1.78, -.62] }

type Trio = [number, number, number]
type Pieza = [T.BufferGeometry, T.Material]
const ink = outline(.018)
const mat = (color: T.ColorRepresentation, clase?: Clase, doble = false) => {
  const m = new T.MeshToonMaterial({ color, gradientMap: softRamp, side: doble ? T.DoubleSide : T.FrontSide })
  return clase ? detail(m, clase, { ao: false, bump: clase === 'wood' ? 1 : .6, rim: .12 }) : m
}
const torno = (pts: [number, number][], n = 26) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n)
const bola = (r: number, e: Trio = [1, 1, 1]) => new T.SphereGeometry(r, 14, 10).scale(...e)
/** Varias copias unidas en una sola malla: x, y, z y giro. */
const copias = (g: T.BufferGeometry, sitios: [number, number, number, number?][]) => mergeGeometries(sitios.map(([x, y, z, giro = 0]) => g.clone().rotateY(giro).translate(x, y, z)))
/** Repartidos en un plato o un cuenco: capas de n cosas a un radio y una altura. */
const capas = (...lista: [number, number, number][]) => lista.flatMap(([n, r, y], k) => Array.from({ length: n }, (_, i): [number, number, number, number] => { const a = (i / n) * 6.283 + k * .7; return [Math.cos(a) * r, y + (i % 2) * .015, Math.sin(a) * r, a * 2.3] }))
const CUENCO: [number, number][] = [[.01, 0], [.22, 0], [.24, .04], [.40, .18], [.44, .30], [.41, .31], [.36, .20], [.01, .12]]
const PLATO: [number, number][] = [[.01, 0], [.28, 0], [.46, .07], [.46, .10], [.28, .04], [.01, .04]]

/** Cómo se modela cada cosa. Mide alrededor de un palmo; lo que se añada aquí ya se puede convidar. */
const MODELOS: Record<TreatId, () => Pieza[]> = {
  aceitunas: () => [
    [torno(CUENCO), mat(0xb8693c, 'skin', true)],
    [copias(bola(.078, [1, .9, 1.25]), capas([9, .29, .25], [5, .15, .31])), mat(0x8a9a3c)],
    [copias(bola(.078, [1, .9, 1.25]), capas([4, .22, .30], [1, 0, .38])), mat(0x55632a)],
  ],
  pitarra: () => [
    [torno([[.01, 0], [.20, 0], [.30, .14], [.34, .34], [.26, .56], [.15, .66], [.15, .76], [.20, .84], [.17, .84], [.11, .74], [.01, .70]]).translate(-.16, 0, 0), mat(0xb8693c, 'skin', true)],
    [new T.TorusGeometry(.17, .038, 8, 18, 3.5).rotateZ(-1.75).translate(.11, .50, 0), mat(0xa85c32, 'skin')],
    [torno([[.01, 0], [.10, 0], [.13, .24], [.115, .24], [.01, .02]], 18).translate(.38, 0, .22), mat(0xe9e2d4, undefined, true)],
    [new T.CylinderGeometry(.118, .105, .02, 18).translate(.38, .19, .22), mat(0x7a1f33)],
  ],
  queso: () => [
    [new T.CylinderGeometry(.50, .50, .06, 28).translate(0, .03, 0), mat(0xa8713f, 'wood')],
    [new T.CylinderGeometry(.36, .36, .24, 26, 1, false, .5, 5.3).translate(0, .18, 0), mat(0xd9a441, 'skin')],
    [mergeGeometries([.5, 5.8].map((a) => new T.PlaneGeometry(.36, .24).translate(.18, .18, 0).rotateY(a - 1.571))), mat(0xf6e3a6, undefined, true)],
    [new T.CylinderGeometry(.34, .34, .15, 10, 1, false, -.28, .56).translate(.06, .135, .16), mat(0xf1d68c, 'skin', true)],
  ],
  castanas: () => [
    [torno(CUENCO), mat(0xc9a05a, 'wood', true)],
    [copias(bola(.105, [1.1, .8, .95]), capas([7, .28, .25], [4, .13, .33])), mat(0x6e3419)],
    [copias(bola(.060, [1.2, .5, .5]), capas([7, .28, .315], [4, .13, .40])), mat(0xf0cf97)],
  ],
  perrunillas: () => [
    [torno(PLATO), mat(0xf4ead8, undefined, true)],
    [copias(bola(.145, [1, .42, .82]), capas([5, .25, .10], [3, .12, .19])), mat(0xd99a4e, 'skin')],
    [copias(bola(.045, [1.4, .4, .8]), capas([5, .25, .165], [3, .12, .255])), mat(0xfbf0d6)],
  ],
  cafe: () => [
    [torno(PLATO).scale(.82, .8, .82), mat(0xf4ead8, undefined, true)],
    [torno([[.01, .05], [.11, .05], [.21, .16], [.24, .32], [.22, .32], [.18, .17], [.01, .09]]), mat(0xfbf4e6, undefined, true)],
    [new T.TorusGeometry(.085, .024, 8, 16).translate(.27, .22, 0), mat(0xfbf4e6)],
    [new T.CylinderGeometry(.212, .19, .02, 22).translate(0, .265, 0), mat(0x4a2615)],
  ],
}

const suave = (x: number) => x * x * (3 - 2 * x)
interface Servido { obj: T.Group; t: number; de: T.Vector3; a: T.Vector3; /** Se está retirando. */ fuera: boolean }

/** Lo convidado: viaja de quien lo ofrece a quien lo recibe, se queda en la mesa y se recoge con la mano. */
export class Convites {
  readonly group = new T.Group()
  private servidos = new Map<number, Servido>()

  /** `de` es el sitio de quien lo ofrece. */
  pon(lista: readonly { id: number; item: TreatId; to: Seat; de: T.Vector3 }[]) {
    for (const [id, s] of this.servidos) if (!lista.some((x) => x.id === id) && !s.fuera) { s.fuera = true; s.t = 0 }
    for (const { id, item, to, de } of lista) {
      if (this.servidos.has(id)) continue
      const obj = new T.Group(), [x, z] = SITIO_CONVITE[to]
      for (const [g, m] of MODELOS[item]()) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.add(new T.Mesh(g, ink)); obj.add(o) }
      this.group.add(obj); this.servidos.set(id, { obj, t: 0, de, a: new T.Vector3(x, .01, z), fuera: false })
    }
  }

  update(dt: number) {
    for (const [id, s] of this.servidos) {
      if (s.t > 1) continue
      s.t += dt * (s.fuera ? 3 : 1.25); const k = Math.min(1, s.t)
      if (s.fuera) { s.obj.scale.setScalar(Math.max(.001, 1 - k)); if (k === 1) this.retira(id, s); continue }
      const w = suave(k); s.obj.position.lerpVectors(s.de, s.a, w); s.obj.position.y += Math.sin(w * Math.PI) * .55
      s.obj.scale.setScalar(Math.min(1, .3 + k * 1.4)); s.obj.rotation.y = (1 - w) * 1.4
    }
  }

  private retira(id: number, { obj }: Servido) {
    obj.removeFromParent(); this.servidos.delete(id)
    obj.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); if (o.material !== ink) (o.material as T.Material).dispose() } })
  }
}
