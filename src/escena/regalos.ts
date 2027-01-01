import * as T from 'three'
import type { GiftId } from '../clans/clans'
import { placeOf, type Variant } from '../content/places'
import { F, lienzo, type Copia, type Taller } from './taller'

/** Regalos de las familias que se ven en la mesa. Cada uno se monta con las herramientas del escenario, en el sitio que sea. */
export const REGALOS: Partial<Record<GiftId, (t: Taller, lugar: Variant) => void>> = { tinajas, vareo, tabla, horno, jamones, miel, abejas }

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

/** Jamones que cuelgan de las vigas de la boiga. */
function jamones({ many, lathe, mat }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'boiga') return
  const pieza = lathe([[.01, 0], [.34, .06], [.56, .38], [.56, .78], [.36, 1.25], [.16, 1.62], [.12, 1.95], [.16, 2.06], [.12, 2.22], [.01, 2.26]], 22).scale(1, 1, .62)
  const sitios = [[-2.9, -9.6, 1], [-1.75, -9.9, .9], [1.75, -9.9, .92], [2.9, -9.6, 1.04], [-4.1, -9.5, .9], [4.15, -9.5, .9]], alto = (i: number) => 2.05 + (i % 2) * .35
  many(pieza, mat(0x96492a, 'skin'), sitios.map(([x, z, s], i): Copia => [[x, alto(i), z], [0, i * 1.3, .05 * (i % 3 - 1)], [s, s, s]]))
  many(new T.SphereGeometry(.34, 16, 10).scale(1, 1.25, .25), mat(0xe9c998), sitios.map(([x, z, s], i): Copia => [[x, alto(i) + .62 * s, z + .29 * s], [-.06, 0, .25], [s, s, s]]), false)
  many(new T.SphereGeometry(.13, 10, 8).scale(1, 1.5, 1), mat(0x2a2022), sitios.map(([x, z, s], i): Copia => [[x, alto(i) + 2.16 * s, z], [0, 0, 0], [s, s, s]]), false)
  many(new T.CylinderGeometry(.025, .025, 1, 6), mat(0xd8c08a), sitios.map(([x, z, s], i): Copia => { const de = alto(i) + 2.1 * s; return [[x, (de + 7.2) / 2, z], [0, 0, 0], [1, 7.2 - de, 1]] }), false)
}

/** Un tocón con el tarro de miel y tres velas encendidas. */
function miel({ put, many, lathe, mat, madera, halo, group, cada }: Taller) {
  const x = 2.15, z = -7.7, y = F + 3.2
  put(lathe([[.01, 0], [1.05, 0], [.9, .5], [.84, 1.8], [.92, 3.2], [.01, 3.2]], 14), madera, x, F, z); put(new T.CylinderGeometry(.84, .84, .03, 20), mat(0xd9b27c, 'wood'), x, y + .01, z, 1, false)
  put(lathe([[.01, 0], [.33, 0], [.38, .08], [.38, .56], [.30, .68], [.30, .76], [.01, .76]], 24), mat(0xe39a1e), x - .30, y, z + .05); put(lathe([[.47, 0], [.40, .10], [.34, .22], [.01, .25]], 18), mat(0xf3ead6, 'cloth'), x - .30, y + .68, z + .05)
  put(new T.BoxGeometry(.34, .26, .02), mat(0xfbf4e0), x - .30, y + .32, z + .43, 1, false); put(new T.SphereGeometry(.075, 10, 8).scale(1.3, 1, .4), mat(0xe0a020), x - .30, y + .33, z + .45, 1, false)
  const velas = [[.28, .22, .75], [.52, -.10, .52], [.14, -.34, .98]]
  many(new T.CylinderGeometry(.13, .14, 1, 16), mat(0xeec46a), velas.map(([a, b, h]): Copia => [[x + a, y + h / 2, z + b], [0, 0, 0], [1, h, 1]]))
  const llama = new T.ConeGeometry(.055, .2, 8), fuego = new T.MeshBasicMaterial({ color: 0xffd76a, fog: false }), llamas = velas.map(([a, b, h]) => { const m = new T.Mesh(llama, fuego); m.position.set(x + a, y + h + .12, z + b); group.add(m); return m }), luz = halo(x + .3, y + 1, z + .2, 2.2); group.add(luz)
  let t = 0; cada.push((dt) => { t += dt; llamas.forEach((m, i) => { m.scale.y = 1 + .18 * Math.sin(t * 9 + i * 2) }); luz.material.opacity = .42 + .06 * Math.sin(t * 7) })
}

/** En el campo, corros de flores junto a la mesa y abejas que van de una a otra. */
function abejas({ N, many, mat, cada }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'campo') return
  const flores = Array.from({ length: 46 }, (_, i): [number, number, number, number] => { const lado = i % 2 ? 1 : -1; const z = -7.5 - N(i, 3) * 4.5; return [lado * (3.1 + N(i, 1) * (1.5 - z * .25)), F + .8 + N(i, 2) * 1.1, z, 1.5 + N(i, 4) * .7] })
  many(new T.CylinderGeometry(.025, .035, 1, 5), mat(0x5f8a3c), flores.map(([x, y, z]): Copia => [[x, (F + y) / 2, z], [0, 0, 0], [1, y - F, 1]]), false)
  const tonos = ['#f6f0e0', '#e8a0b8', '#a98ad0', '#f2c738', '#e0603a']
  many(new T.SphereGeometry(.13, 8, 6).scale(1, .35, .6), mat(0xffffff), flores.flatMap(([x, y, z, s], i) => Array.from({ length: 6 }, (_, k): Copia => { const a = (k / 6) * 6.283; return [[x + Math.cos(a) * .15 * s, y + Math.sin(a) * .15 * s * .8, z + Math.sin(a) * .06], [.5, 0, a], [s, s, s], tonos[i % 5]] })), false)
  many(new T.SphereGeometry(.085, 10, 8), mat(0xd9901c), flores.map(([x, y, z, s], i): Copia => [[x, y, z + .05], [0, 0, 0], [s, s, s * .7], i % 5 === 3 ? '#8a4a1c' : undefined]), false)
  const n = 12, vacias = Array.from({ length: n }, (): Copia => [[0, 0, 0]])
  const partes = [many(new T.SphereGeometry(.085, 10, 8).scale(1.45, 1, 1), mat(0xf0b428), vacias), many(new T.TorusGeometry(.074, .024, 6, 14).rotateY(Math.PI / 2), mat(0x2a1a12), vacias, false), many(new T.SphereGeometry(.09, 8, 5).scale(.6, .1, 1.5), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 }), vacias, false)].flat()
  const o = new T.Object3D(); let t = 0
  cada.push((dt) => {
    t += dt
    for (let i = 0; i < n; i++) {
      const en = (k: number) => flores[(i * 7 + k * 5) % flores.length], paso = t / (2.6 + N(i, 5)) + i, k = Math.floor(paso), u = Math.min(1, (paso - k) * 1.7), e = u * u * (3 - 2 * u), a = en(k), b = en(k + 1)
      o.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + .26 + Math.sin(e * Math.PI) * 1.1 + Math.sin(t * 9 + i) * .04, a[2] + (b[2] - a[2]) * e + .12)
      o.rotation.set(0, b[0] < a[0] ? Math.PI : 0, Math.sin(t * 5 + i) * .15); o.scale.setScalar(1.7); o.updateMatrix(); for (const p of partes) p.setMatrixAt(i, o.matrix)
    }
    for (const p of partes) p.instanceMatrix.needsUpdate = true
  })
}
