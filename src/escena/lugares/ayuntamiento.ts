import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Variant } from '../../content/places'
import { adornos, aOtraHora, HORAS } from '../adornos'
import { F, lienzo, PAL, piedras, trazo, type Copia, type Lienzo, type Taller } from '../taller'

const Z = -14, TECHO = 7.2

/** El Ayuntamiento: el salón de plenos, con su balcón a la plaza y el Jálama al fondo. */
export function ayuntamiento(t: Taller, v: Variant) {
  const a = adornos(t), boda = v === 'ayuntamiento-boda', navidad = v === 'ayuntamiento-navidad'
  const { mat, put, many, lathe, mueble, plano, suelo, vecino, motas, cada, group, halo, ambiente, rincon, rayo, inkM, cierra } = t
  const nogal = mat(0x7a4526, 'wood'), roble = mat(0xa3683a, 'wood'), oro = mat(0xe0b045, 'skin'), tapiz = mat(0x8c2f3a, 'cloth'), hierro = mat(0x2f2c30)
  // suelo de tablas y alfombra
  suelo(lienzo(256, 256, (x, R) => { for (let j = 0; j < 8; j++) for (let i = -1; i < 2; i++) { const X = i * 180 + (j % 2) * 90; x.fillStyle = ['#a86f42', '#b57a4a', '#9d6539', '#b07446'][(R() * 4) | 0]; x.fillRect(X, j * 32, 180, 32); x.strokeStyle = '#5f3a20'; x.lineWidth = 2; x.strokeRect(X, j * 32, 180, 32); x.strokeStyle = 'rgba(70,40,18,.25)'; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(X, j * 32 + 8 + k * 8); x.bezierCurveTo(X + 60, j * 32 + 4 + k * 8 + R() * 6, X + 120, j * 32 + 10 + k * 8, X + 180, j * 32 + 8 + k * 8); x.stroke() } } }), [9, 9])
  const alf = new T.Mesh(new T.PlaneGeometry(6.4, 20), new T.MeshBasicMaterial({ map: lienzo(256, 800, (x) => { x.fillStyle = '#8c2f3a'; x.fillRect(0, 0, 256, 800); x.strokeStyle = '#e0b045'; x.lineWidth = 9; x.strokeRect(14, 14, 228, 772); x.lineWidth = 3; x.strokeRect(28, 28, 200, 744) }) })); alf.rotation.x = -Math.PI / 2; alf.position.set(0, F + .008, -2.6); group.add(alf)
  // paredes: zócalo de madera y cal, con tres balcones
  const H = TECHO - F, balcones = [-8.2, 0, 8.2], bw = 3.5, by = 2.9
  const pared = (w: number, huecos: number[]) => lienzo(Math.round(w * 50), Math.round(H * 50), (x: Lienzo, R) => {
    const W = x.canvas.width, h = x.canvas.height, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f1e2c2'); g.addColorStop(1, '#e2cba0'); x.fillStyle = g; x.fillRect(0, 0, W, h)
    for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(${R() > .5 ? '255,248,226' : '120,85,45'},${R() * .05})`; x.beginPath(); x.ellipse(R() * W, R() * h, 10 + R() * 50, 6 + R() * 24, R() * 3, 0, 7); x.fill() }
    const z = h - 145; x.fillStyle = '#8a5230'; x.fillRect(0, z, W, 145); x.fillStyle = '#a3683a'; x.fillRect(0, z, W, 14); trazo(x, 2); for (let i = 10; i < W; i += 84) { x.fillStyle = '#97603a'; x.strokeStyle = '#4a2a18'; x.lineWidth = 3; x.fillRect(i, z + 28, 66, 100); x.strokeRect(i, z + 28, 66, 100); x.strokeStyle = 'rgba(255,225,170,.35)'; x.strokeRect(i + 8, z + 36, 50, 84) }
    x.fillStyle = '#c9a368'; x.fillRect(0, 0, W, 26); x.fillStyle = '#8a5230'; x.fillRect(0, 26, W, 6)
    for (const c of huecos) { const X = (c + w / 2) * 50, r = (bw / 2) * 50; piedras(x, R, PAL, X - r - 34, h - (by - F) * 50 - 34, r * 2 + 68, (by - F) * 50 + 40, () => true, .8); x.clearRect(X - r, h - (by - F) * 50, r * 2, (by - F) * 50 + 2) }
  })
  const fondo = plano(pared(32, balcones), 32, H, 0, (TECHO + F) / 2, Z); fondo.material.transparent = true; fondo.material.alphaTest = .5
  for (const s of [-1, 1]) plano(pared(36, []), 36, H, s * 16, (TECHO + F) / 2, 4, -s * Math.PI / 2)
  for (const z of [-12.4, -8.6, -4.8]) mueble(new T.BoxGeometry(32, .5, .5), nogal, [0, TECHO - .2, z])
  // lo que se ve por los balcones: la plaza, los tejados y el Jálama
  plano(lienzo(1400, 512, (x, R) => {
    const g = x.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#86c8ea'); g.addColorStop(1, '#fff0c8'); x.fillStyle = g; x.fillRect(0, 0, 1400, 512)
    x.fillStyle = '#a9b8b4'; x.beginPath(); x.moveTo(330, 330); x.bezierCurveTo(520, 250, 600, 110, 690, 96); x.bezierCurveTo(790, 92, 880, 220, 1100, 330); x.fill(); trazo(x, 3)
    PAL.monte.forEach((m, i) => { x.fillStyle = m; x.beginPath(); x.moveTo(0, 512); for (let q = 0; q <= 1400; q += 8) x.lineTo(q, 268 + i * 36 - Math.sin(q * .008 + i * 2) * 22); x.lineTo(1400, 512); x.fill(); trazo(x, 2) })
    for (let i = 0; i < 30; i++) { const X = i * 50 - 20 + R() * 18, w = 52 + R() * 26, y = 356 + R() * 42; x.fillStyle = ['#f5ead2', '#ecd9b4', '#e2cda6'][i % 3]; x.fillRect(X, y, w, 170); trazo(x, 2); x.strokeRect(X, y, w, 170); x.fillStyle = navidad ? '#f4f8ff' : '#b8623a'; x.beginPath(); x.moveTo(X - 6, y); x.lineTo(X + w / 2, y - 24); x.lineTo(X + w + 6, y); x.closePath(); x.fill(); x.stroke(); x.fillStyle = navidad ? '#ffd98a' : '#5b7f8c'; x.fillRect(X + w * .35, y + 22, 13, 18) }
  }), 40, 14, 0, .6, -23)
  for (const x of balcones) {
    for (const s of [-1, 1]) { mueble(new T.BoxGeometry(.22, by - F, .4), nogal, [x + s * bw / 2, (by + F) / 2, Z + .05]); mueble(new T.BoxGeometry(1.5, by - F - .2, .1), roble, [x + s * (bw / 2 + .55), (by + F) / 2 - .05, Z + .62], s * .72); mueble(lathe([[.50, 0], [.44, 2], [.34, 4.2], [.46, 6.4]], 14).scale(1, 1, .45), tapiz, [x + s * (bw / 2 + .42), F + .3, Z + .75]) }
    mueble(new T.BoxGeometry(bw + .5, .26, .46), nogal, [x, by + .05, Z + .05]); mueble(new T.CylinderGeometry(.06, .06, bw + 2.2, 8).rotateZ(Math.PI / 2), oro, [x, by + .48, Z + .7])
    // barandilla de hierro
    for (let i = 0; i <= 12; i++) mueble(new T.BoxGeometry(.05, 1.5, .05), hierro, [x - bw / 2 + (i * bw) / 12, F + .75, Z - .7]); mueble(new T.BoxGeometry(bw + .1, .09, .12), hierro, [x, F + 1.5, Z - .7])
  }
  // banderas, reloj y retrato del Jálama
  const bandera = (x: number, c: string[]) => { mueble(new T.CylinderGeometry(.05, .05, 5.0, 8), oro, [x, F + 2.5, Z + 1.0]); mueble(new T.SphereGeometry(.13, 10, 8), oro, [x, F + 5.05, Z + 1.0]); const g = new T.CylinderGeometry(.16, .46, 2.9, 14, 1, true); const map = lienzo(8, 90, (q) => c.forEach((k, i) => { q.fillStyle = k; q.fillRect(0, (i * 90) / c.length, 8, 90 / c.length + 1) })); const m = new T.MeshToonMaterial({ map, side: T.DoubleSide }); const o = new T.Mesh(g, m); o.position.set(x, F + 3.35, Z + 1.05); o.add(new T.Mesh(g, inkM)); group.add(o) }
  bandera(-4.9, ['#3f8a4f', '#fbf6ea', '#2a2422']); bandera(-4.1, ['#c43a30', '#f0c64a', '#f0c64a', '#c43a30']); bandera(-3.3, ['#3a569c'])
  const esfera = lienzo(128, 128, (x) => { x.fillStyle = '#fbf3df'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#2a1710'; for (let i = 0; i < 12; i++) { const q = (i * Math.PI) / 6; x.beginPath(); x.arc(64 + Math.sin(q) * 48, 64 - Math.cos(q) * 48, i % 3 ? 3 : 6, 0, 7); x.fill() } }); put(new T.CylinderGeometry(.80, .80, .16, 30).rotateX(Math.PI / 2), nogal, 4.1, 2.5, Z + .1); plano(esfera, 1.35, 1.35, 4.1, 2.5, Z + .2)
  const aguja = (w: number, l: number, vel: number) => { const m = new T.Mesh(new T.BoxGeometry(w, l, .03).translate(0, l * .42, 0), new T.MeshBasicMaterial({ color: 0x2a1710 })); m.position.set(4.1, 2.5, Z + .25); group.add(m); let r = 9; cada.push((dt) => { r += dt; m.rotation.z = -r * vel }) }; aguja(.07, .36, .02); aguja(.045, .54, .24)
  // araña del techo
  for (const x of [-5.6, 5.6]) { const g = new T.Group(); g.position.set(x, TECHO, -9.4); group.add(g); const ar = new T.Mesh(new T.TorusGeometry(1.05, .07, 8, 30).rotateX(Math.PI / 2), oro); ar.position.y = -2.6; ar.add(new T.Mesh(ar.geometry, inkM)); const c = new T.Mesh(new T.CylinderGeometry(.03, .03, 2.6), nogal); c.position.y = -1.3; g.add(ar, c); g.add(new T.Mesh(mergeGeometries([0, 1, 2, 3, 4, 5].map((i) => new T.SphereGeometry(.14, 10, 8).translate(Math.sin(i * 1.047) * 1.05, -2.4, Math.cos(i * 1.047) * 1.05))), new T.MeshBasicMaterial({ color: 0xfff0b8, fog: false }))); g.add(halo(0, -2.4, .3, 4.4)); let r = x; cada.push((dt) => { r += dt; g.rotation.z = Math.sin(r * .7) * .012 }) }

  // archivadores y cuadros en las paredes de los lados
  for (const s of [-1, 1]) {
    for (const z of [-10.8, -2.4]) { mueble(new T.BoxGeometry(.9, 3.5, 2.6), nogal, [s * 15.5, F + 1.75, z]); many(new T.BoxGeometry(.5, .62, .15), mat(0xffffff), Array.from({ length: 45 }, (_, i): Copia => [[s * 15.15, F + .62 + ((i / 15) | 0) * 1.05, z - 1.1 + (i % 15) * .157], [0, 0, 0], [1, .85 + t.N(i, z) * .4, 1], ['#8c2f3a', '#3f6b57', '#b98a4e', '#4a5a78', '#e0d2b0'][(t.N(i, 3) * 5) | 0]]), false) }
    mueble(new T.BoxGeometry(.14, 2.1, 3.0), oro, [s * 15.92, 2.3, -6.6]); plano(lienzo(192, 128, (x) => { x.fillStyle = s < 0 ? '#9fc8d6' : '#e9c48a'; x.fillRect(0, 0, 192, 128); x.fillStyle = s < 0 ? '#7f9a8c' : '#a8775a'; x.beginPath(); x.moveTo(0, 100); x.quadraticCurveTo(70, 90, 96, 30); x.quadraticCurveTo(126, 84, 192, 96); x.lineTo(192, 128); x.lineTo(0, 128); x.fill(); x.fillStyle = '#6f8a48'; x.fillRect(0, 104, 192, 24) }), 2.7, 1.8, s * 15.83, 2.3, -6.6, -s * Math.PI / 2)
  }

  const estrado = () => { mueble(new T.BoxGeometry(11, .34, 3.4), roble, [0, F + .17, -11.9]) }
  /** Banco corrido para el público. */
  const banco = (x: number, z: number, ry: number) => { for (const [w, h, d, px, py, pz] of [[3.6, .16, .95, 0, 1.16, 0], [3.6, 1.3, .14, 0, 1.95, -.46], [.16, 1.16, .9, -1.7, .58, 0], [.16, 1.16, .9, 1.7, .58, 0]]) mueble(new T.BoxGeometry(w, h, d).translate(px, py, pz), nogal, [x, F, z], ry) }
  for (const s of [-1, 1]) { banco(s * 9.9, -5.6, -s * 1.05); banco(s * 12.4, -8.4, -s * 1.05) }
  ambiente([[0, -10.5, 5], [-8.2, -11, 5], [8.2, -11, 5]], { borde: .5, foco: '255,226,160' }); rincon(32, 3, [0, F + .03, -12.5], [Math.PI / 2, 0, Math.PI], .42); rincon(32, 2.4, [0, TECHO - 1.3, Z + .06], [Math.PI, 0, 0], .32); for (const s of [-1, 1]) rincon(36, 3.4, [s * 15.95, F + 1.7, 4], [0, -s * Math.PI / 2, 0], .4)
  const luz = { cielo: '#f4f0ff', suelo: '#a87f5c', h: 1.18, sol: '#fff0d2', k: 2.7, pos: [-5, 9, 8] as [number, number, number], contra: '#ffd08a', env: .56, fondo: '#dcc59c', niebla: '#e4d0a8' }

  if (boda) {
    estrado(); a.mesaLarga(-2.3, -12.3, 3.4, '#fbf7f0', ['#fbf3ee', '#f2b9c6', '#e0b045'], 1.2, 2.1)
    vecino('traje', { a: '#3a4258', b: '#8c2f3a', en: [-2.3, -13.1], suelo: F + .34, mira: .1, gesto: 'vara', lleva: ['vara', 'medalla'] })
    vecino('novia', { a: '#fbf7f0', b: '#fbf7f0', en: [-2.95, -10.0], mira: .65, gesto: 'ramo', lleva: ['ramo'] }); vecino('traje', { a: '#2f3a44', b: '#c9a15a', pelo: '#2b1a12', piel: '#c98f68', en: [-1.6, -10.1], mira: -.45, gesto: 'quieto' })
    vecino('mono', { a: '#c76a86', b: '#c76a86', en: [-5.0, -9.7], mira: 1.0, gesto: 'lanza', lleva: ['cesta'] }); vecino('boina', { a: '#4d4a58', en: [3.9, -9.9], mira: -.9, gesto: 'quieto' }); vecino('quinta', { a: '#f2b9c6', b: '#fbf3df', chico: true, en: [2.5, -8.9], mira: -1.2, gesto: 'lanza', lleva: ['corona', 'cesta'] })
    vecino('rizos', { a: '#5f6fa0', b: '#3a3a52', en: [-9.6, -5.7], mira: 1.05, gesto: 'sentado' }); vecino('calvo', { a: '#8fa3ad', b: '#3a2f2a', en: [9.5, -5.9], mira: -1.05, gesto: 'sentado' }); vecino('melena', { a: '#3f8a86', b: '#e6d3a0', en: [11.9, -8.6], mira: -1.05, gesto: 'sentado' }); vecino('pelo', { a: '#4a5a48', b: '#4a5a48', en: [2.6, -11.4], suelo: F + .34, mira: -.25, gesto: 'acordeon', lleva: ['acordeon'] })
    // arco de flores sobre los novios y guirnaldas en los bancos
    put(new T.TorusGeometry(1.75, .07, 6, 30, Math.PI), nogal, -2.3, F + 3.1, -10.9); for (const s of [-1, 1]) put(new T.CylinderGeometry(.07, .07, 2.9, 8), nogal, -2.3 + s * 1.75, F + 1.6, -10.9)
    a.flores(Array.from({ length: 64 }, (_, i) => { const q = i / 63, h = q < .2 ? q / .2 : q > .8 ? (1 - q) / .2 : 1, an = Math.PI * Math.min(1, Math.max(0, (q - .2) / .6)); return [-2.3 + (h < 1 ? (q < .5 ? -1.75 : 1.75) : -Math.cos(an) * 1.75), h < 1 ? F + .3 + h * 2.8 : F + 3.1 + Math.sin(an) * 1.75, -10.8] }), undefined, .22)
    for (const s of [-1, 1]) a.flores(Array.from({ length: 14 }, (_, i) => [s * 4.6 + Math.sin(i * 2.4) * .34, F + 1.6 + (i % 5) * .14, -8.2 + Math.cos(i * 2.4) * .34]), undefined, .18); many(lathe([[.01, 0], [.30, 0], [.14, .3], [.14, 1.0], [.40, 1.5], [.01, 1.45]], 16), mat(0xf2ead8, 'skin'), [[[-4.6, F, -8.2]], [[4.6, F, -8.2]]])
    a.cae(60, 'petalos', [11, 8, 5, F, -9.4]); for (const x of balcones) rayo([x - .6, 2.6, Z + .3], [x + 1.4, F, -6.5], 3.0, .20); motas(16, 0xfff0c4, .14, [20, 8, 8, -2, -8], .06)
    return cierra(luz)
  }
  if (navidad) {
    estrado()
    // el belén, sobre una mesa larga con musgo
    a.mesaLarga(-.6, -11.6, 6.4, '#4f7a4a', [], 1.9, 1.9); const y = F + 1.97, paja = mat(0xd9b765, 'straw'), corcho = mat(0x7a5236, 'wood')
    many(new T.IcosahedronGeometry(1, 1), mat(0x6f8f45), Array.from({ length: 15 }, (_, i): Copia => [[-3.1 + i * .37, y + .02, -12.1 + (i % 3) * .2], [0, i, 0], [.42, .16 + (i % 4) * .07, .36]])); mueble(new T.BoxGeometry(1.5, .9, .10), corcho, [-.6, y + .45, -12.1]); for (const s of [-1, 1]) { mueble(new T.BoxGeometry(.10, .95, .8), corcho, [-.6 + s * .75, y + .47, -11.8]); const te = put(new T.BoxGeometry(1.05, .09, 1.1), paja, -.6 + s * .42, y + 1.18, -11.8); te.rotation.z = -s * .55 }
    const fig = lathe([[.01, 0], [.17, 0], [.13, .28], [.10, .38], [.01, .42]], 12), cab = new T.SphereGeometry(.10, 10, 8), fs: [number, number, string][] = [[-.9, -11.6, '#4a76a8'], [-.28, -11.6, '#8a5a34'], [-2.6, -11.1, '#a8402c'], [-2.1, -11.3, '#6f5a3e'], [.9, -11.2, '#c43a30'], [1.3, -11.1, '#4f8a5a'], [1.7, -11.0, '#7a5a9c']]
    many(fig, mat(0xffffff), fs.map(([x, z, c]): Copia => [[x, y, z], [0, 0, 0], [1, 1, 1], c])); many(cab, mat(0xe2b08d, 'skin'), fs.map(([x, z]): Copia => [[x, y + .46, z]])); put(new T.BoxGeometry(.34, .14, .2), paja, -.6, y + .07, -11.35); put(new T.SphereGeometry(.08, 8, 6), mat(0xf2cdb0), -.6, y + .18, -11.35)
    const es = new T.Mesh(new T.OctahedronGeometry(.2), new T.MeshBasicMaterial({ color: 0xffe08a, fog: false })); es.position.set(-.6, y + 1.85, -11.9); group.add(es, halo(-.6, y + 1.85, -11.8, 2.2))
    // el abeto, con sus luces
    const X = 5.0, ZA = -11.0; put(new T.CylinderGeometry(.22, .28, 1.2, 10), corcho, X, F + .9, ZA); put(lathe([[.01, 0], [.55, 0], [.68, .6], [.01, .62]], 18), tapiz, X, F + .34, ZA)
    many(lathe([[.01, 0], [1, 0], [.72, .32], [.34, .84], [.01, 1.1]], 18), mat(0x3f7047, 'cloth'), [[1.75, 1.35, 1.5], [1.42, 2.35, 1.5], [1.08, 3.35, 1.45], [.72, 4.3, 1.4]].map(([r, h, e]): Copia => [[X, F + h, ZA], [0, r, 0], [r, e, r]]))
    const luces = many(new T.SphereGeometry(.11, 8, 6), new T.MeshBasicMaterial({ fog: false }), Array.from({ length: 52 }, (_, i): Copia => { const q = i / 52, r = (1.72 - q * 1.5) * 1.0, an = i * 1.9; return [[X + Math.sin(an) * r, F + 1.5 + q * 4.0, ZA + Math.cos(an) * r], [0, 0, 0], [1, 1, 1], ['#ffe08a', '#ff7a5a', '#8fd06a', '#7ab8ff'][i % 4]] }), false)[0]
    const col = new T.Color(); let r = 0; cada.push((dt) => { r += dt; for (let i = 0; i < 52; i++) luces.setColorAt(i, col.set(['#ffe08a', '#ff7a5a', '#8fd06a', '#7ab8ff'][i % 4]).multiplyScalar(.72 + .28 * Math.sin(r * 2 + i * 1.3))); luces.instanceColor!.needsUpdate = true })
    const st = new T.Mesh(new T.OctahedronGeometry(.34), es.material); st.position.set(X, F + 6.1, ZA); group.add(st, halo(X, F + 6.1, ZA + .2, 2.6), halo(X, F + 3.4, ZA + 1.4, 6)); many(new T.BoxGeometry(1, 1, 1), mat(0xffffff), [[3.5, .62, '#c43a30'], [6.5, .74, '#4f8a5a'], [4.3, .5, '#e0b045'], [5.8, .5, '#4a86b8']].map(([x, s, c], i): Copia => [[x as number, F + .34 + (s as number) / 2, -9.9 + (i % 2) * .4], [0, i * .5, 0], [s as number, s as number, s as number], c as string]))
    vecino('traje', { a: '#3a4258', b: '#8c2f3a', en: [-3.6, -9.8], mira: .7, gesto: 'zambomba', lleva: ['zambomba', 'bufanda'] }); vecino('rizos', { a: '#7d4a63', b: '#54657a', en: [-5.6, -9.0], mira: .9, gesto: 'pandereta', lleva: ['pandereta', 'navideno'] }); vecino('mono', { a: '#a8402c', b: '#3f6b57', en: [-7.4, -8.2], mira: 1, gesto: 'baila', lleva: ['bufanda-verde'] })
    vecino('quinto', { a: '#d9a63a', b: '#3f6688', chico: true, en: [1.0, -9.0], mira: 3.0, gesto: 'saluda', lleva: ['lana-azul'] }); vecino('quinta', { a: '#c76a86', chico: true, en: [2.6, -9.2], mira: 2.4, gesto: 'baila', lleva: ['navideno'] }); vecino('boina', { a: '#5d6f55', en: [8.3, -9.2], mira: -.9, gesto: 'brinda', lleva: ['bufanda'] }); vecino('pan', { a: '#8a9bb0', b: '#7a2f28', en: [9.7, -8.2], mira: -1.0, gesto: 'charla' })
    vecino('calvo', { a: '#4f6f5a', b: '#3a2f2a', en: [11.9, -8.6], mira: -1.05, gesto: 'sentado' })
    a.farolillos([[-15, 4.8, -12.8], [-4, 5.4, -12.8], [4, 5.4, -12.8], [15, 4.8, -12.8]], .7, 9, true); a.cae(90, 'nieve', [34, 11, 5, F, -18.5]); motas(14, 0xffe7b0, .14, [20, 8, 8, -2, -8], .05)
    return aOtraHora(cierra(luz), t, { ...HORAS.noche, suelo: '#c4aaa0', h: .92, k: .86, mezcla: { cielo: ['#c8b8e0', .4], sol: ['#ffd9a8', .8], contra: ['#ff9a4a', .8], fondo: ['#7a5a58', .6], niebla: ['#8a6a5c', .6] } })
  }
  // un pleno: la corporación en su mesa y el alcalde de pie, con la vara
  estrado(); a.mesaLarga(0, -11.7, 9.4, '#8c2f3a', [], 1.3, 2.24); const ym = F + 2.32
  many(new T.BoxGeometry(.62, .03, .44), mat(0xfbf6e6), [-3.9, -2.6, 2.4, 3.8, 1.2].map((x, i): Copia => [[x, ym, -11.5], [0, (i - 2) * .12, 0]])); many(lathe([[.01, 0], [.11, 0], [.13, .32], [.01, .30]], 10), mat(0x9fc4cf), [-3.1, 1.8, 3.2].map((x): Copia => [[x, ym, -11.8]])); put(lathe([[.01, .0], [.20, 0], [.22, .1], [.03, .16], [.03, .3], [.01, .32]], 14), oro, -1.1, ym, -11.5)
  const silla: Copia[] = [-4.1, -2.5, 0, 2.2, 3.8].map((x) => [[x, F + 2.15, -13.15]]); many(new T.BoxGeometry(1.15, 2.6, .18), tapiz, silla)
  vecino('traje', { a: '#3a4258', b: '#8c2f3a', en: [-2.5, -12.7], suelo: F + .34, mira: .2, gesto: 'vara', lleva: ['vara', 'medalla'] })
  vecino('mono', { a: '#3f6b7a', b: '#3a3a44', en: [-4.1, -12.8], suelo: F + .6, mira: .2, gesto: 'sentado' }); vecino('traje', { a: '#5d4a3a', b: '#4f7a5a', pelo: '#2e211a', piel: '#b87b58', en: [2.2, -12.8], suelo: F + .6, mira: -.1, gesto: 'sentado' }); vecino('melena', { a: '#a8504a', b: '#3a3a44', en: [3.8, -12.8], suelo: F + .6, mira: -.3, gesto: 'sentado' }); vecino('calvo', { a: '#8fa3ad', b: '#5a3a28', en: [0, -12.8], suelo: F + .6, mira: .1, gesto: 'sentado' })
  vecino('boina', { a: '#6f5a3e', en: [-5.9, -9.4], mira: 2.4, gesto: 'charla' }); vecino('rizos', { a: '#6d5a78', b: '#54657a', en: [-9.6, -5.7], mira: 1.05, gesto: 'sentado' }); vecino('gorra', { a: '#4d5f78', b: '#7a6a4c', en: [9.5, -5.9], mira: -1.05, gesto: 'sentado' }); vecino('pan', { a: '#8c9a7a', b: '#8c3a2c', en: [12.0, -8.6], mira: -1.05, gesto: 'sentado' })
  vecino('pelo', { a: '#33404a', b: '#33404a', en: [7.4, -10.4], paso: .85, plan: [{ espera: 6, mira: -.7 }, { ir: [4.9, -9.2] }, { ir: [-4.2, -9.0] }, { espera: 5, gesto: 'charla', mira: 2.9 }, { ir: [7.4, -10.4] }] })
  for (const x of balcones) rayo([x - .6, 2.6, Z + .3], [x + 1.6, F, -6.5], 3.0, .20); motas(20, 0xffe7b0, .15, [22, 8, 8, -2, -8], .06)
  return cierra(luz)
}
