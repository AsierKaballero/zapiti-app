import * as T from 'three'
import type { GestureId } from '../engine'

export type Agarre = GestureId | 'puno' | 'plana'
export type Trio = readonly [number, number, number]
export interface Postura { en: Trio; punta: Trio; palma: Trio; codo: Trio; agarre: Agarre; giro?: number; prisa?: number }

/** Largo del brazo y del antebrazo hasta la muñeca. */
const A = .95, B = 1.10
const ARRIBA = new T.Vector3(0, 1, 0), ABAJO = new T.Vector3(0, -1, 0)

/** Un brazo con hombro, codo y muñeca: se le dice dónde va la mano y él dobla el codo. */
export class Brazo {
  readonly root = new T.Group()
  private mano = new T.Group()
  private en: T.Vector3 | null = null
  private q = new T.Quaternion()
  private codo = new T.Vector3()
  private agarre: Agarre = 'plana'

  private lado: 1 | -1
  private arriba: T.Mesh
  private abajo: T.Mesh
  private manos: Partial<Record<Agarre, T.Mesh>>

  constructor(lado: 1 | -1, hombro: T.Vector3, arriba: T.Mesh, abajo: T.Mesh, manos: Partial<Record<Agarre, T.Mesh>>) {
    this.lado = lado; this.arriba = arriba; this.abajo = abajo; this.manos = manos
    hombro.x *= lado; this.root.position.copy(hombro)
    for (const [k, m] of Object.entries(manos)) { m.visible = k === this.agarre; m.scale.setScalar(.92); this.mano.add(m) }
    this.root.add(arriba, abajo, this.mano)
  }
  tiene(g: GestureId) { return !!this.manos[g] }

  /** Lleva la mano a una postura. Lo que se da para el lado contrario se refleja solo. */
  ve(p: Postura, dt: number) {
    const f = Math.sign(p.en[0] || 1) !== this.lado && this.lado === -1 ? -1 : 1, v = (t: Trio) => new T.Vector3(t[0] * f, t[1], t[2])
    const k = 1 - Math.exp(-(p.prisa ?? 9) * dt), destino = v(p.en).sub(this.root.position)
    // Ejes de la mano: los dedos en +y y la palma en +z.
    const y = v(p.punta).normalize(), z = v(p.palma), x = new T.Vector3().crossVectors(y, z).normalize(); z.crossVectors(x, y)
    const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); if (p.giro) q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), p.giro))
    const pista = v(p.codo)
    if (!this.en) { this.en = destino; this.q.copy(q); this.codo.copy(pista) } else { this.en.lerp(destino, k); this.q.slerp(q, k); this.codo.lerp(pista, k) }
    if (p.agarre !== this.agarre) { this.manos[this.agarre]!.visible = false; this.agarre = p.agarre; this.manos[p.agarre]!.visible = true }
    // Dos huesos: el codo cae hacia donde diga la pista.
    const W = this.en.clone(), d = T.MathUtils.clamp(W.length(), .35, A + B - .01); W.setLength(d)
    const n = W.clone().divideScalar(d), a = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - a * a))
    const lado = this.codo.clone().addScaledVector(n, -this.codo.dot(n)).normalize(), E = n.clone().multiplyScalar(a).addScaledVector(lado, h)
    this.arriba.quaternion.setFromUnitVectors(ABAJO, E.clone().normalize())
    this.abajo.position.copy(E); this.abajo.quaternion.setFromUnitVectors(ARRIBA, W.clone().sub(E).normalize())
    this.mano.position.copy(W); this.mano.quaternion.copy(this.q)
  }
}
