import * as T from 'three'
import type { PrizeIds } from '../content/prizes'
import type { Taller } from './taller'

type Celebracion = PrizeIds['celebration']

/** Algo que cae sobre la mesa. `aire`: 0 cae a plomo y bota; 1 baja planeando. */
interface Lluvia { n: number; forma: T.BufferGeometry; material: T.Material; colores: readonly string[]; aire: number; /** Altura a la que queda su centro al posarse. */ grosor: number }

const TIEMPO = 7, RADIO = 3.2, CENTRO = .7

/** Cae, se posa en el tapete y desaparece. */
function llueve({ group, N, cada, alGanar, inkM }: Taller, { n, forma, material, colores, aire, grosor }: Lluvia) {
  const capas = [new T.InstancedMesh(forma, material, n), new T.InstancedMesh(forma, inkM, n)], o = new T.Object3D(), c = new T.Color()
  for (let i = 0; i < n; i++) capas[0].setColorAt(i, c.set(colores[i % colores.length]))
  capas.forEach((m) => { m.frustumCulled = false; m.visible = false }); group.add(...capas)
  const caida = aire ? 2.9 : 6.5
  let t = TIEMPO
  alGanar.push(() => { t = 0 })
  cada.push((dt) => {
    // Con el movimiento reducido el tiempo no corre: no llega a verse.
    if (t >= TIEMPO || !dt) return
    t += dt
    for (let i = 0; i < n; i++) {
      const s = Math.max(0, t - N(i, 1) * 1.3), alto = 6 + N(i, 2) * 2.5, recorrido = aire ? s * caida : caida * s * s, llega = aire ? alto / caida : Math.sqrt(alto / caida), y = alto - recorrido
      const bote = !aire && s > llega ? Math.abs(Math.sin((s - llega) * 8)) * .55 * Math.exp(-(s - llega) * 3.5) : 0, vuelo = Math.min(1, s / llega)
      const a = N(i, 3) * 6.283, r = Math.sqrt(N(i, 4)) * RADIO, vaiven = aire * Math.sin(s * 2.6 + i) * .45 * (1 - vuelo)
      o.position.set(Math.cos(a) * r * .8 + vaiven, Math.max(y, 0) + grosor + bote, CENTRO + Math.sin(a) * r)
      // Gira mientras cae y se queda tumbada.
      o.rotation.set((1 - vuelo) * (5 + i % 3), i * 1.7 + vuelo * 2, (1 - vuelo) * (3 + i % 4))
      o.scale.setScalar(Math.max(.001, Math.min(1, (TIEMPO - t) / .8))); o.updateMatrix(); capas.forEach((m) => m.setMatrixAt(i, o.matrix))
    }
    capas.forEach((m) => { m.instanceMatrix.needsUpdate = true; m.visible = t < TIEMPO })
  })
}

/** Hoja apuntada, algo combada, tumbada en el suelo. */
function hoja(largo: number, ancho: number) {
  const f = new T.Shape(); f.moveTo(0, -largo / 2); f.quadraticCurveTo(ancho, 0, 0, largo / 2); f.quadraticCurveTo(-ancho, 0, 0, -largo / 2)
  const g = new T.ExtrudeGeometry(f, { depth: .015, bevelEnabled: false, curveSegments: 6 }), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + (p.getY(i) / largo) ** 2 * .12)
  g.computeVertexNormals(); return g.rotateX(-Math.PI / 2)
}

function chinos(t: Taller) { llueve(t, { n: 46, forma: new T.CylinderGeometry(.2, .2, .06, 20), material: t.mat(0xffffff), colores: ['#d9a21b', '#e6b73a', '#c98f12'], aire: 0, grosor: .05 }) }
function castanas(t: Taller) { llueve(t, { n: 40, forma: new T.SphereGeometry(.19, 14, 10).scale(1, .72, .9), material: t.mat(0xffffff, 'skin'), colores: ['#7a3b1c', '#8c4a22', '#6a3018'], aire: 0, grosor: .14 }) }
function hojas(t: Taller) { llueve(t, { n: 70, forma: hoja(.52, .13), material: t.mat(0xffffff), colores: ['#6f8442', '#8a9a5c', '#a9b48a'], aire: 1, grosor: .03 }) }
function azahar(t: Taller) { llueve(t, { n: 84, forma: hoja(.26, .15), material: t.mat(0xffffff), colores: ['#fffdf5', '#fff3da', '#ffe9c9'], aire: 1, grosor: .03 }) }

/** Pavesas que suben alrededor de la mesa, como en una hoguera. */
function pavesas({ group, N, cada, alGanar, halo }: Taller) {
  const chispas = Array.from({ length: 54 }, () => { const h = halo(0, 0, 0, .3); h.visible = false; group.add(h); return h })
  let t = TIEMPO
  alGanar.push(() => { t = 0 })
  cada.push((dt) => {
    if (t >= TIEMPO) return
    t += dt
    chispas.forEach((h, i) => {
      const s = t - N(i, 1) * 3, vida = s / 3, a = N(i, 2) * 6.283, r = 2.6 + N(i, 3) * 1.4
      h.visible = s > 0 && vida < 1 && t < TIEMPO
      h.position.set(Math.cos(a) * r + Math.sin(s * 3 + i) * .3, -.4 + s * (1.5 + N(i, 4)), CENTRO + Math.sin(a) * r)
      h.scale.setScalar((.22 + N(i, 5) * .25) * (1 + .3 * Math.sin(s * 14 + i))); h.material.opacity = Math.sin(Math.min(1, Math.max(0, vida)) * Math.PI)
    })
  })
}

/** Cómo se celebra en la mesa. Añadir una pide su premio en `content/prizes.ts` y montarla aquí. */
export const CELEBRACIONES: Record<Celebracion, ((t: Taller) => void) | null> = { aplauso: null, chinos, castanas, hojas, azahar, pavesas }
