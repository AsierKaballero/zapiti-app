import * as T from 'three'
import type { GiftId } from '../clans/clans'
import { placeOf, type Variant } from '../content/places'
import { F, lienzo, type Copia, type Taller } from './taller'

/** Regalos de las familias que se ven en la mesa. Cada uno se monta con las herramientas del escenario, en el sitio que sea. */
export const REGALOS: Partial<Record<GiftId, (t: Taller, lugar: Variant) => void>> = { tinajas, vareo, tabla, horno }

/** Tres tinajas de aceite, a la vista entre los jugadores. */
function tinajas({ many, lathe, mat, barro }: Taller) {
  const panza = lathe([[.01, 0], [.30, 0], [.42, .18], [.66, .75], [.70, 1.15], [.56, 1.6], [.36, 1.82], [.34, 1.92], [.44, 2.0], [.40, 2.04], [.01, 2.02]], 26), tapa = lathe([[.01, .16], [.07, .15], [.08, .07], [.42, .05], [.44, 0], [.01, 0]], 22)
  const sitios = [[-2.5, -6.1, 1.06], [-3.6, -6.9, 1.28], [2.75, -6.4, 1.16]]
  many(panza, barro, sitios.map(([x, z, s], i): Copia => [[x, F, z], [0, i, 0], [s, s, s]]))
  many(tapa, mat(0xa8713f, 'wood'), sitios.map(([x, z, s]): Copia => [[x, F + 2.02 * s, z], [0, 0, 0], [s, s, s]]))
  // Un reguero verde de aceite en el hombro de cada una.
  many(new T.SphereGeometry(.09, 10, 8), mat(0x9aa23a), sitios.map(([x, z, s]): Copia => [[x + .2 * s, F + 1.5 * s, z + .56 * s], [-.5, 0, 0], [s, 2.6 * s, .5 * s]]), false)
}

/** Al ganar en el olivar, caen aceitunas sobre los mantos. */
function vareo({ group, N, mat, alGanar, cada }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'olivar') return
  const manto = new T.MeshBasicMaterial({ color: 0x5d7a4c, transparent: true, opacity: .8 })
  // En el vareo los mantos ya están puestos.
  if (lugar !== 'olivar-vareo') for (const s of [-1, 1]) { const m = new T.Mesh(new T.CircleGeometry(2.3, 28), manto); m.rotation.x = -Math.PI / 2; m.position.set(s * 2.9, F + .035, -6.2); group.add(m) }
  const n = 120, aceitunas = new T.InstancedMesh(new T.SphereGeometry(.11, 8, 6).scale(1, 1.35, 1), mat(0xffffff), n), o = new T.Object3D(), color = new T.Color()
  for (let i = 0; i < n; i++) aceitunas.setColorAt(i, color.set(['#5b6b2a', '#3a2a3e', '#7d8f3a'][i % 3]))
  aceitunas.frustumCulled = false; aceitunas.visible = false; group.add(aceitunas)
  let t = 0
  alGanar.push(() => { t = 0; aceitunas.visible = true })
  cada.push((dt) => {
    if (!aceitunas.visible) return
    t += dt
    for (let i = 0; i < n; i++) {
      const cae = Math.max(0, t - N(i, 1) * 1.6), alto = 7 + N(i, 2) * 2, y = alto - 7 * cae * cae, suelo = F + .1, bote = y < suelo ? Math.max(0, Math.sin((cae - Math.sqrt((alto - suelo) / 7)) * 9)) * .3 * Math.exp(-(cae - 1.2) * 3) : 0
      const a = N(i, 3) * 6.283, r = Math.sqrt(N(i, 4)) * 2.2; o.position.set((i % 2 ? 2.9 : -2.9) + Math.cos(a) * r, Math.max(y, suelo + bote), -6.2 + Math.sin(a) * r); o.rotation.set(cae * 4 + i, i, 0); o.scale.setScalar(t > 7 ? Math.max(.001, 1 - (t - 7)) : 1); o.updateMatrix(); aceitunas.setMatrixAt(i, o.matrix)
    }
    aceitunas.instanceMatrix.needsUpdate = true
    if (t > 8) aceitunas.visible = false
  })
}

/** Un tonel con quesos, uno de ellos abierto, y la hogaza. */
function tabla({ put, many, lathe, mat, madera }: Taller) {
  const x = -2, z = -7.7, alto = 3.3, y = F + alto
  put(lathe([[.01, 0], [.72, 0], [.92, .9], [.96, 1.65], [.92, 2.4], [.72, alto], [.01, alto]], 22), madera, x, F, z)
  many(new T.TorusGeometry(.92, .045, 6, 26).rotateX(Math.PI / 2), mat(0x4a4f56), [.8, 2.5].map((h): Copia => [[x, F + h, z], [0, 0, 0], [.96, 1, .96]]), false)
  put(new T.CylinderGeometry(1.05, 1.05, .1, 26), mat(0xc08a52, 'wood'), x, y + .05, z)
  const queso = mat(0xd9a441, 'skin'), pasta = mat(0xf6e3a6)
  put(new T.CylinderGeometry(.42, .42, .34, 24), queso, x - .34, y + .27, z - .12); put(new T.CylinderGeometry(.34, .34, .28, 24), mat(0xb9722f, 'skin'), x - .30, y + .58, z - .14)
  put(new T.CylinderGeometry(.40, .40, .30, 20, 1, false, .5, 1.1), queso, x + .05, y + .25, z + .34); many(new T.PlaneGeometry(.40, .30), pasta, [[[x + .145, y + .25, z + .516], [0, -1.07, 0]], [[x + .25, y + .25, z + .334], [0, 1.6, 0]]], false)
  const miga = mat(0xb9742f, 'skin'); put(new T.SphereGeometry(.42, 20, 12).scale(1.15, .62, .9), miga, x + .42, y + .32, z - .22); many(new T.BoxGeometry(.05, .03, .44), mat(0xf2d9a2), [-.18, 0, .18].map((d): Copia => [[x + .42 + d, y + .575 - Math.abs(d) * .16, z - .22], [0, .5, 0]]), false)
}

/** El horno de la Quesería, encendido al fondo del bar. */
function horno({ put, group, mat, cada, halo }: Taller, lugar: Variant) {
  if (lugar !== 'bar') return
  const x = 2.1, z = -13.45, y = F
  const ladrillo = lienzo(256, 256, (c, R) => { c.fillStyle = '#d9b48c'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 10; j++) for (let i = -1; i < 6; i++) { c.fillStyle = ['#b5583a', '#a64c32', '#c26a47'][(R() * 3) | 0]; c.fillRect(i * 51 + (j % 2) * 25 + 2, j * 25.6 + 2, 47, 21.5) } })
  const cuerpo = new T.Shape(); cuerpo.moveTo(-1.15, 0); cuerpo.lineTo(-1.15, 2.5); cuerpo.absarc(0, 2.5, 1.15, Math.PI, 0, true); cuerpo.lineTo(1.15, 0)
  const boca = new T.Path(); boca.moveTo(-.62, 1.75); boca.lineTo(-.62, 2.3); boca.absarc(0, 2.3, .62, Math.PI, 0, true); boca.lineTo(.62, 1.75); cuerpo.holes.push(boca)
  const forma = new T.ExtrudeGeometry(cuerpo, { depth: .9, bevelEnabled: false, curveSegments: 18 }), obra = mat(0xffffff); ladrillo.wrapS = ladrillo.wrapT = T.RepeatWrapping; ladrillo.repeat.set(.55, .55); obra.map = ladrillo
  put(forma, obra, x, y, z - .45)
  const fondo = new T.Mesh(new T.PlaneGeometry(1.3, 1.3), new T.MeshBasicMaterial({ color: 0x5a1d0c })); fondo.position.set(x, y + 2.25, z - .3); group.add(fondo)
  put(new T.BoxGeometry(1.7, .16, .5), mat(0xd6c0a0), x, y + 1.68, z + .55)
  const luz = halo(x, y + 2.3, z + .6, 3.2); group.add(luz)
  const fuego = [0xff7a1f, 0xffb52e, 0xfff0a0].map((color, i) => { const g = new T.Shape(); g.moveTo(0, 0); g.bezierCurveTo(-.42, .1, -.28, .45, -.05, .8); g.bezierCurveTo(.02, .55, .42, .45, .28, .1); g.lineTo(0, 0); const m = new T.Mesh(new T.ShapeGeometry(g), new T.MeshBasicMaterial({ color, fog: false })); m.position.set(x + [-.1, .12, .02][i], y + 1.78, z - .2 + i * .06); m.scale.setScalar(1.1 - i * .25); group.add(m); return m })
  let t = 0
  cada.push((dt) => { t += dt; fuego.forEach((m, i) => { m.scale.y = (1.1 - i * .25) * (1 + .16 * Math.sin(t * (7 + i * 2) + i)); m.scale.x = (1.1 - i * .25) * (1 + .1 * Math.sin(t * 5 + i * 2)) }); luz.material.opacity = .6 + .1 * Math.sin(t * 6) })
}
