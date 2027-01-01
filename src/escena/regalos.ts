import * as T from 'three'
import type { GiftId } from '../clans/clans'
import { placeOf, type Variant } from '../content/places'
import { F, lienzo, type Copia, type Taller } from './taller'

/** Regalos de las familias que se ven en la mesa. Cada uno se monta con las herramientas del escenario, en el sitio que sea. */
export const REGALOS: Partial<Record<GiftId, (t: Taller, lugar: Variant) => void>> = { tinajas, vareo, tabla, horno, jamones, miel, abejas, frutas, huerto, manta, amanecer, tarros, huevos, gallinas, farol, luna }
/** Regalos que se ponen en el mismo sitio, a un lado y a otro de la mesa: se turnan de una partida a otra para no amontonarse. */
const RINCONES: readonly (readonly GiftId[])[] = [['tabla', 'frutas', 'huevos'], ['miel', 'manta']]
export const sinAmontonar = (regalos: readonly GiftId[], turno: number): GiftId[] =>
  RINCONES.reduce<GiftId[]>((lista, rincon) => { const hay = rincon.filter((r) => lista.includes(r)); return lista.filter((r) => !hay.includes(r) || r === hay[turno % hay.length]) }, [...regalos])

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

/** Una cesta de fruta sobre dos cajas de la huerta. */
function frutas({ put, many, mat, madera, N }: Taller) {
  const x = -2.2, z = -7.9, alto = 1.15, y = F + alto * 2, caja = mat(0xc4935a, 'wood')
  for (const k of [0, 1]) {
    many(new T.BoxGeometry(1.9, .3, .07), caja, [.22, .56, .9].flatMap((h): Copia[] => [-1, 1].map((s): Copia => [[x + k * .06, F + k * alto + h, z + s * .62], [0, 0, 0]])))
    many(new T.BoxGeometry(.07, .3, 1.24), caja, [.22, .56, .9].flatMap((h): Copia[] => [-1, 1].map((s): Copia => [[x + k * .06 + s * .93, F + k * alto + h, z]])), false)
    many(new T.BoxGeometry(.12, alto, .12), madera, [-1, 1].flatMap((a) => [-1, 1].map((b): Copia => [[x + k * .06 + a * .86, F + (k + .5) * alto, z + b * .55]])), false)
  }
  put(new T.BoxGeometry(1.86, .08, 1.2), caja, x + .06, y - .02, z)
  const mimbre = mat(0xb07a3e, 'wood')
  put(new T.CylinderGeometry(.82, .58, .5, 24), mimbre, x + .06, y + .27, z); many(new T.TorusGeometry(.82, .07, 8, 30).rotateX(Math.PI / 2), mimbre, [[[x + .06, y + .52, z]], [[x + .06, y + .28, z], [0, 0, 0], [.9, 1, .9]]], false)
  put(new T.TorusGeometry(.8, .05, 8, 30, Math.PI), mimbre, x + .06, y + .52, z)
  const tonos = ['#d5342c', '#f0902a', '#e9c23a', '#8fae3c', '#c8244a']
  many(new T.SphereGeometry(.2, 16, 12), mat(0xffffff, 'skin'), Array.from({ length: 17 }, (_, i): Copia => { const r = Math.sqrt(i / 17) * .62, a = i * 2.4; return [[x + .06 + Math.cos(a) * r, y + .84 - r * .42, z + Math.sin(a) * r], [0, 0, 0], [1, .94, 1], tonos[Math.floor(N(i, 2) * 5)]] }))
  many(new T.SphereGeometry(.085, 10, 8), mat(0x6a3f7c), Array.from({ length: 12 }, (_, i): Copia => [[x + .58 + (i % 3) * .11 - Math.floor(i / 3) * .01, y + .62 - Math.floor(i / 3) * .12, z + .66 + (i % 2) * .07]]))
}

/** El olivar, con la huerta en flor a los dos lados: tomateras, girasoles y frutales. */
function huerto({ N, many, mat, arboles }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'olivar') return
  arboles([[-5.4, -12.5, .8], [5.6, -12.2, .8]], { hojas: ['#f6cfd8', '#f2b3c4', '#fbe6ea'], corteza: 0x6a4632, copa: [1.5, .8], alto: 3.6, cerca: 2 })
  const filas = [-1, 1].flatMap((s) => [0, 1, 2].flatMap((f) => Array.from({ length: 5 }, (_, i): [number, number, number] => [s * (3 + f * 1.15 + i * .2), F, -7.4 - i * 1.15])))
  many(new T.SphereGeometry(1, 10, 6).scale(.62, .16, .62), mat(0x7a5230), filas.map(([x, y, z]): Copia => [[x, y, z]]), false)
  many(new T.CylinderGeometry(.03, .035, 1, 5), mat(0xb98a52, 'wood'), filas.map(([x, y, z], i): Copia => { const h = i % 5 === 4 ? 2.6 : 1.7; return [[x, y + h / 2, z], [0, 0, 0], [1, h, 1]] }), false)
  many(new T.IcosahedronGeometry(.3, 1), mat(0xffffff), filas.flatMap(([x, y, z], i) => [0, 1, 2].map((k): Copia => [[x + (N(i, k) - .5) * .3, y + .42 + k * .44, z + (N(i, k + 4) - .5) * .3], [k, i, 0], [1 - k * .16, .9, 1 - k * .16], ['#5d8f3a', '#6fa043', '#4f7f36'][(i + k) % 3]])))
  many(new T.SphereGeometry(.1, 10, 8), mat(0xffffff, 'skin'), filas.flatMap(([x, y, z], i) => [0, 1, 2, 3].map((k): Copia => { const a = N(i, k + 9) * 3.1; return [[x + Math.cos(a) * .3, y + .4 + k * .3, z + .1 + Math.sin(a) * .24], [0, 0, 0], [1, 1, 1], i % 2 ? '#dc3a2a' : '#f2c738'] })), false)
  const soles = filas.filter((_, i) => i % 5 === 4)
  many(new T.ConeGeometry(.1, .3, 5).translate(0, .32, 0), mat(0xf2b824), soles.flatMap(([x, y, z]) => Array.from({ length: 12 }, (_, k): Copia => [[x, y + 2.6, z + .1], [0, 0, (k / 12) * 6.283]])), false)
  many(new T.SphereGeometry(.24, 14, 10).scale(1, 1, .4), mat(0x6a3f20), soles.map(([x, y, z]): Copia => [[x, y + 2.6, z + .14]]))
}

/** La manta de pastor, doblada sobre un banco con el cayado al lado. */
function manta({ put, many, mat, madera }: Taller) {
  const x = 2.15, z = -7.8, alto = 2.15
  put(new T.BoxGeometry(2.3, .16, .9), madera, x, F + alto, z); many(new T.CylinderGeometry(.08, .1, alto, 8), madera, [-1, 1].flatMap((a) => [-1, 1].map((b): Copia => [[x + a * .95, F + alto / 2, z + b * .3], [b * .06, 0, -a * .06]])))
  const tela = lienzo(256, 256, (c) => {
    c.fillStyle = '#efe4cb'; c.fillRect(0, 0, 256, 256)
    for (const [a, g, t] of [[0, 20, '#5b3a26'], [30, 8, '#5b3a26'], [110, 34, '#8a5a34'], [156, 8, '#5b3a26'], [220, 16, '#5b3a26']] as const) { c.fillStyle = t; c.globalAlpha = .78; c.fillRect(a, 0, g, 256); c.fillRect(0, a, 256, g) }
    c.globalAlpha = .12; c.strokeStyle = '#2a1710'; for (let i = 0; i < 256; i += 4) { c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke() }
  })
  tela.wrapS = tela.wrapT = T.RepeatWrapping
  const lana = mat(0xffffff, 'cloth'); lana.map = tela
  // Cae por delante del banco y hace una onda suave.
  const g = new T.PlaneGeometry(1.5, 2.6, 24, 30), p = g.attributes.position, v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const u = 1.3 - v.y, cae = Math.max(0, u - 1), onda = Math.sin(v.x * 8) * .05 * Math.min(1, cae * 1.6)
    p.setXYZ(i, v.x, cae ? .2 - cae : .2 + .02 * Math.sin(v.x * 5), cae ? .5 + onda + cae * .05 : -.5 + u)
  }
  g.computeVertexNormals(); lana.side = T.DoubleSide; put(g, lana, x - .1, F + alto, z, 1, false)
  const doblada = new T.BoxGeometry(1.5, .2, .8, 1, 1, 1); put(doblada, lana, x - .1, F + alto + .26, z - .02); put(doblada, lana, x - .08, F + alto + .47, z - .04)
  many(new T.CylinderGeometry(.022, .03, .2, 5), mat(0xefe4cb), Array.from({ length: 15 }, (_, i): Copia => [[x - .8 + i * .1, F + alto - 1.48, z + .59]]), false)
  put(new T.TubeGeometry(new T.CatmullRomCurve3([[1.3, 0, .5], [1.22, 2.2, .1], [1.18, 3.3, 0], [1.34, 3.62, 0], [1.56, 3.46, 0], [1.52, 3.22, 0]].map(([a, b, c]) => new T.Vector3(a, b, c))), 30, .065, 8), mat(0x8a5a32, 'wood'), x, F, z)
}

/** El campo al amanecer: bancos de niebla y ciervos que levantan la cabeza. */
function amanecer({ group, N, mat, cada, lathe, inkM }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'campo') return
  const bruma = lienzo(256, 128, (c, R) => { for (let i = 0; i < 26; i++) { const x = 40 + R() * 176, y = 50 + R() * 34, r = 18 + R() * 30, g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128) } })
  const bancos = Array.from({ length: 7 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: bruma, color: 0xfff4e6, transparent: true, depthWrite: false, opacity: .75, fog: false })); s.position.set((N(i, 1) - .5) * 16, F + 1 + N(i, 2) * 1.1, -10.5 - i * 1.5); s.scale.set(11, 3.2, 1); group.add(s); return s })
  const pelo = mat(0xa9683a, 'skin'), claro = mat(0xf0dcc0), oscuro = mat(0x3a2418), cuerno = mat(0xd9c09a, 'wood')
  const pata = lathe([[.01, 0], [.07, 0], [.065, .5], [.08, .9], [.14, 1.3], [.01, 1.34]], 10), esfera = new T.SphereGeometry(1, 18, 14)
  const ciervo = (x: number, z: number, s: number, mira: number, astas: boolean, n: number) => {
    const g = new T.Group(), cuello = new T.Group(); g.position.set(x, F, z); g.scale.set(s * mira, s, s)
    const pon = (a: T.Object3D, geo: T.BufferGeometry, m: T.Material, en: [number, number, number], escala: [number, number, number], giro = 0) => { const o = new T.Mesh(geo, m); o.position.set(...en); o.scale.set(...escala); o.rotation.z = giro; if (m === pelo) o.add(new T.Mesh(geo, inkM)); a.add(o) }
    for (const [a, b] of [[-.55, .17], [-.62, -.17], [.52, .17], [.45, -.17]]) { pon(g, pata, pelo, [a, 0, b], [1, 1, 1]); pon(g, esfera, oscuro, [a, .05, b], [.085, .07, .085]) }
    pon(g, esfera, pelo, [0, 1.55, 0], [.86, .40, .33]); pon(g, esfera, pelo, [.48, 1.62, 0], [.42, .42, .32]); pon(g, esfera, claro, [-.84, 1.66, 0], [.12, .2, .16])
    cuello.position.set(.72, 1.78, 0); g.add(cuello)
    pon(cuello, new T.CylinderGeometry(.15, .25, .95, 14), pelo, [.18, .36, 0], [1, 1, .9], -.42); pon(cuello, esfera, pelo, [.44, .86, 0], [.24, .21, .18]); pon(cuello, esfera, pelo, [.64, .78, 0], [.22, .12, .12], -.2); pon(cuello, esfera, oscuro, [.84, .74, 0], [.05, .05, .07])
    for (const l of [-1, 1]) {
      pon(cuello, esfera, pelo, [.32, 1.02, l * .22], [.07, .09, .2]); pon(cuello, esfera, oscuro, [.52, .91, l * .155], [.04, .05, .03])
      if (astas) for (const [de, a, r] of [[[.36, 1.02, .08], [.14, 1.62, .34], .035], [[.14, 1.62, .34], [.26, 2.14, .42], .028], [[.28, 1.24, .17], [.56, 1.5, .2], .024], [[.14, 1.62, .34], [-.12, 1.92, .4], .022]] as const) {
        const p = new T.Vector3(de[0], de[1], de[2] * l), q = new T.Vector3(a[0], a[1], a[2] * l), o = new T.Mesh(new T.CylinderGeometry(r * .6, r, p.distanceTo(q) + .03, 7), cuerno); o.position.copy(p).lerp(q, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize()); cuello.add(o)
      }
    }
    group.add(g); return { cuello, n }
  }
  const manada = [ciervo(-1.75, -12, 1.3, -1, true, 0), ciervo(1.7, -12.2, 1.2, 1, false, 1), ciervo(3.3, -11.6, .8, -1, false, 2)]
  let t = 0
  cada.push((dt) => {
    t += dt
    bancos.forEach((s, i) => { s.position.x += dt * (.10 + N(i, 4) * .14) * (i % 2 ? 1 : -1); if (Math.abs(s.position.x) > 9) s.position.x *= -.99 })
    // Pacen un rato y levantan la cabeza.
    for (const { cuello, n } of manada) { const u = (t / 9 + .46 + n * .37) % 1, baja = u < .45 ? Math.min(1, u * 12) : Math.max(0, 1 - (u - .45) * 12); cuello.rotation.z = -1.75 * baja * baja * (3 - 2 * baja) + .03 * Math.sin(t * 2 + n) }
  })
}

/** Tarros de loza de la botica, en la barra del bar. */
function tarros({ many, lathe, mat }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'bar') return
  const y = F + 3.31, sitios: [number, number, number][] = [[-3.75, -11.05, 1], [-3.2, -11.2, .8], [-1.85, -11.05, 1.1], [-1.25, -11.2, .85], [-.65, -11.0, .95], [.1, -11.1, 1.1], [.75, -11.0, .85]]
  const rotulo = lienzo(256, 128, (c) => {
    c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#31628c'; c.fillRect(0, 6, 256, 9); c.fillRect(0, 113, 256, 9)
    c.strokeStyle = '#31628c'; c.lineWidth = 5; c.beginPath(); c.ellipse(64, 64, 40, 32, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(64, 88); c.quadraticCurveTo(60, 60, 66, 42); c.stroke()
    c.fillStyle = '#4f9a6a'; for (const [x, g, a] of [[50, 66, .6], [78, 58, -.6], [52, 50, .6], [76, 74, -.6]]) { c.beginPath(); c.ellipse(x, g, 12, 5, a, 0, 7); c.fill() }
  })
  rotulo.wrapS = T.RepeatWrapping; rotulo.repeat.x = 2
  const loza = mat(0xffffff); loza.map = rotulo
  many(new T.CylinderGeometry(.25, .22, .62, 22), loza, sitios.map(([x, z, s]): Copia => [[x, y + .31 * s, z], [0, Math.PI / 4, 0], [s, s, s]]))
  many(lathe([[.01, .62], [.20, .62], [.23, .68], [.27, .70], [.27, .76], [.14, .86], [.05, .90], [.08, .97], [.01, 1.02]], 20), mat(0xfbf6e8), sitios.map(([x, z, s]): Copia => [[x, y, z], [0, 0, 0], [s, s, s]]))
}

/** Un cesto de huevos sobre un tajo, con paja. */
function huevos({ put, many, lathe, mat, madera, N }: Taller) {
  const x = -2.15, z = -7.8, alto = 2.75, y = F + alto, mimbre = mat(0xb98443, 'wood')
  put(lathe([[.01, 0], [1.0, 0], [.88, .5], [.84, 2], [.9, alto], [.01, alto]], 14), madera, x, F, z); put(new T.CylinderGeometry(.84, .84, .03, 20), mat(0xd9b27c, 'wood'), x, y + .01, z, 1, false)
  put(lathe([[.01, 0], [.48, 0], [.70, .30], [.78, .52], [.70, .52], [.5, .2], [.01, .16]], 26), mimbre, x, y + .02, z); many(new T.TorusGeometry(.75, .06, 8, 30).rotateX(Math.PI / 2), mimbre, [[[x, y + .54, z]]], false); put(new T.TorusGeometry(.73, .05, 8, 28, Math.PI).rotateY(.5), mimbre, x, y + .54, z)
  many(new T.ConeGeometry(.02, .5, 4), mat(0xe3c267), Array.from({ length: 60 }, (_, i): Copia => { const a = N(i, 1) * 6.283, r = .2 + N(i, 2) * .5; return [[x + Math.cos(a) * r, y + .50, z + Math.sin(a) * r], [N(i, 3) * 3, a, 1.2]] }), false)
  many(new T.SphereGeometry(.19, 16, 12).scale(1, 1.25, 1), mat(0xffffff, 'skin'), Array.from({ length: 12 }, (_, i): Copia => { const r = i < 1 ? 0 : i < 5 ? .28 : .52, a = i * 2.05; return [[x + Math.cos(a) * r, y + .72 - r * .30, z + Math.sin(a) * r], [N(i, 4) - .5, 0, (N(i, 5) - .5) * 1.4], [1, 1, 1], ['#fbf4e4', '#dfae7e', '#c98f5c', '#f2dcc0'][i % 4]] }))
}

/** Gallinas sueltas por el campo: andan a saltitos, se paran y picotean. */
function gallinas({ group, N, mat, cada, inkM }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'campo') return
  const esfera = new T.SphereGeometry(1, 16, 12), rojo = mat(0xd8352a), pico = mat(0xe9a92e), ojo = mat(0x241612)
  const crea = (color: number, ala: number) => {
    const g = new T.Group(), cuello = new T.Group(), pluma = mat(color, 'skin'), alas = mat(ala, 'skin')
    const pon = (a: T.Object3D, geo: T.BufferGeometry, m: T.Material, en: [number, number, number], s: [number, number, number], giro = 0, linea = false) => { const o = new T.Mesh(geo, m); o.position.set(...en); o.scale.set(...s); o.rotation.z = giro; if (linea) o.add(new T.Mesh(geo, inkM)); a.add(o) }
    pon(g, esfera, pluma, [0, .62, 0], [.46, .34, .32], 0, true); pon(g, esfera, pluma, [-.42, .86, 0], [.17, .32, .15], .55, true)
    for (const l of [-1, 1]) { pon(g, esfera, alas, [-.04, .66, l * .28], [.28, .19, .08], .2); pon(g, new T.CylinderGeometry(.025, .025, .36, 6), pico, [.02, .18, l * .12], [1, 1, 1]); pon(g, esfera, pico, [.08, .02, l * .12], [.12, .025, .07]) }
    cuello.position.set(.30, .74, 0); g.add(cuello)
    pon(cuello, esfera, pluma, [.08, .18, 0], [.17, .32, .16], -.3, true); pon(cuello, esfera, pluma, [.18, .46, 0], [.16, .15, .14], 0, true); pon(cuello, new T.ConeGeometry(.055, .16, 8), pico, [.38, .44, 0], [1, 1, 1], -Math.PI / 2)
    for (const [x, y] of [[.10, .60], [.18, .63], [.26, .60]]) pon(cuello, esfera, rojo, [x, y, 0], [.055, .065, .03]); pon(cuello, esfera, rojo, [.30, .33, 0], [.04, .08, .03])
    for (const l of [-1, 1]) pon(cuello, esfera, ojo, [.24, .49, l * .12], [.025, .03, .02])
    group.add(g); return { g, cuello }
  }
  const corral = ([[0xb5622e, 0x8a4522, -3.2, .4], [0xf4ecda, 0xd9cbb0, 3.1, -.6], [0x3a3234, 0x55484a, -3.6, -11], [0xc98a3c, 0x9c5f26, 3.5, -10.9], [0xf4ecda, 0xd9cbb0, -1.9, -10.6]] as const).map(([a, b, x, z], n) => ({ ...crea(a, b), x, z, n }))
  let t = 0
  cada.push((dt) => {
    t += dt
    for (const { g, cuello, x, z, n } of corral) {
      // Cada paseo va de un punto a otro cercano; en la segunda mitad picotea.
      const u = t / (4.5 + N(n, 1) * 2) + n * .4, k = Math.floor(u), f = u - k, en = (i: number, e: number) => (N(i + n * 31, e) - .5) * 1.7, e = Math.min(1, f * 2.2), dx = en(k + 1, 2) - en(k, 2), dz = en(k + 1, 3) - en(k, 3), anda = e < 1 ? 1 : 0
      g.position.set(x + en(k, 2) + dx * e, F + anda * Math.abs(Math.sin(t * 9)) * .05, z + en(k, 3) + dz * e); g.scale.setScalar(1.25); g.rotation.y = Math.atan2(-dz, dx)
      cuello.rotation.z = anda ? Math.sin(t * 9) * .12 : -1.35 * Math.max(0, Math.sin(t * 5 + n)) ** 3
    }
  })
}

/** Dos faroles encendidos en la ermita, con flores al pie. */
function farol({ put, many, mat, halo, group, cada, N }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'ermita') return
  const hierro = mat(0x33373d), sitios = [[-1.95, -10.4], [1.95, -10.4]], alto = 4.1, y = F + alto
  many(new T.CylinderGeometry(.07, .1, alto, 8), hierro, sitios.map(([x, z]): Copia => [[x, F + alto / 2, z]])); many(new T.BoxGeometry(.62, .08, .62), hierro, sitios.flatMap(([x, z]): Copia[] => [[[x, y, z]], [[x, y + .86, z]]]))
  many(new T.ConeGeometry(.5, .4, 4).rotateY(Math.PI / 4), hierro, sitios.map(([x, z]): Copia => [[x, y + 1.1, z]])); many(new T.BoxGeometry(.05, .84, .05), hierro, sitios.flatMap(([x, z]) => [-1, 1].flatMap((a) => [-1, 1].map((b): Copia => [[x + a * .26, y + .43, z + b * .26]]))), false)
  many(new T.BoxGeometry(.48, .8, .48), new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .55, fog: false, depthWrite: false }), sitios.map(([x, z]): Copia => [[x, y + .43, z]]), false)
  const llama = new T.ConeGeometry(.09, .34, 8), fuego = new T.MeshBasicMaterial({ color: 0xff9a2e, fog: false }), luces = sitios.map(([x, z]) => { const m = new T.Mesh(llama, fuego), h = halo(x, y + .45, z + .3, 3); m.position.set(x, y + .32, z); group.add(m, h); return { m, h } })
  put(new T.CylinderGeometry(.34, .25, .45, 16), mat(0xc4683c, 'skin'), sitios[0][0], F + .23, sitios[0][1] + .5); put(new T.CylinderGeometry(.34, .25, .45, 16), mat(0xc4683c, 'skin'), sitios[1][0], F + .23, sitios[1][1] + .5)
  const tonos = ['#e0607a', '#f6f0e0', '#f0b93a', '#9a7ac0'], ramos = sitios.flatMap(([x, z], k) => Array.from({ length: 26 }, (_, i): [number, number, number, number] => [x + (N(i, k + 1) - .5) * 1.5, F + .5 + N(i, k + 3) * 1.9, z + .5 + (N(i, k + 5) - .5) * .5, i]))
  many(new T.SphereGeometry(.15, 8, 6).scale(1, .9, 1), mat(0xffffff), ramos.map(([x, h, z, i]): Copia => [[x, h, z], [0, 0, 0], [1, 1, 1], i % 3 ? tonos[i % 4] : '#5f8f4a']))
  let t = 0; cada.push((dt) => { t += dt; luces.forEach(({ m, h }, i) => { m.scale.y = 1 + .16 * Math.sin(t * 8 + i * 2); h.material.opacity = .55 + .08 * Math.sin(t * 6 + i) }) })
}

/** Cipreses que se mecen y una luna grande detrás de la ermita, donde además se hace de noche. */
function luna({ group, N, mat, many, cada }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'ermita') return
  const cara = lienzo(256, 256, (c, R) => {
    const g = c.createRadialGradient(128, 128, 60, 128, 128, 127); g.addColorStop(0, 'rgba(255,253,238,1)'); g.addColorStop(.62, 'rgba(255,250,226,1)'); g.addColorStop(.68, 'rgba(255,248,220,.35)'); g.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 11; i++) { const a = R() * 6.283, r = R() * 58; c.fillStyle = 'rgba(190,186,170,.38)'; c.beginPath(); c.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 6 + R() * 15, 5 + R() * 11, R() * 3, 0, 7); c.fill() }
  })
  const disco = new T.Mesh(new T.PlaneGeometry(7, 7), new T.MeshBasicMaterial({ map: cara, transparent: true, fog: false, depthWrite: false })); disco.position.set(-5.3, 1.5, -18.2); disco.scale.setScalar(.52); disco.material.userData.luce = true; group.add(disco)
  const copa = new T.ConeGeometry(.85, 7, 12, 14), p = copa.attributes.position, v = new T.Vector3()
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const u = (v.y + 3.5) / 7, r = (Math.sin(Math.min(1, u * 1.25 + .18) * Math.PI) ** .6 || 0) / Math.max(.08, 1 - u) * .8, n = 1 + .12 * Math.sin(v.y * 7 + Math.atan2(v.x, v.z) * 5); p.setXYZ(i, v.x * r * n, v.y, v.z * r * n) }
  copa.computeVertexNormals()
  const sitios = [[-1.3, -15.5, .8], [-2.5, -14.6, .95], [-10, -15.8, 1.2], [8.3, -14.8, 1.15], [10, -16, 1.05]]
  many(new T.CylinderGeometry(.16, .22, 1, 8), mat(0x5a4232, 'wood'), sitios.map(([x, z]): Copia => [[x, F + .5, z]]), false)
  const arboles = sitios.map(([x, z, s], i) => { const g = new T.Group(); g.position.set(x, F + .6, z); const m = new T.Mesh(copa, mat([0x3f6b45, 0x356040, 0x47754c][i % 3])); m.position.y = 3.5; g.scale.setScalar(s); g.add(m); group.add(g); return g })
  let t = 0; cada.push((dt) => { t += dt; arboles.forEach((g, i) => { g.rotation.z = Math.sin(t * .7 + N(i, 1) * 6) * .018 }) })
}
