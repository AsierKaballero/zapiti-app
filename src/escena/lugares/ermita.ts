import * as T from 'three'
import type { Variant } from '../../content/places'
import { adornos, aOtraHora, HORAS } from '../adornos'
import { F, lienzo, piedras, trazo, type Copia, type Taller } from '../taller'

/** La ermita: capilla encalada entre castaños, tranquila, de romería o con la lumbre de las castañas. */
export function ermita(t: Taller, v: Variant) {
  const { N, mat, put, many, mueble, plano, vecino, motas, cielo, nubes, aves, arboles, tapia, pasta, prado, cada, group, inkM, ambiente, maleza, ladera, sombrasDeNube, cierra } = t, a = adornos(t)
  const romeria = v === 'ermita-romeria', calbotes = v === 'ermita-calbotes'
  cielo('#8fcbe4', '#fff2cc', () => {}, true)
  if (romeria) prado('#98b858', ['#86a84a', '#aec870', '#789a42', '#c0cf7c'], '#5f883c', ['#fff6dc', '#f2c738', '#d9483a', '#b58ac0'])
  else if (calbotes) prado('#b59a58', ['#a5843f', '#c9a55a', '#b8703a', '#94893f'], '#85753a', ['#c98a4a', '#b8703a', '#d9a53a'])
  else prado('#a7ad62', ['#96a052', '#bdb872', '#c4a05a', '#87984c'], '#6f8440', ['#fff6dc', '#e9b93a', '#c98a4a'])
  const q = { piedra: ['#c4b49a', '#b3a286', '#d2c3aa', '#a69478'], junta: '#857459' }
  // camino empedrado hasta la puerta
  const cam = lienzo(256, 1700, (x, R) => piedras(x, R, { ...q, junta: '#9b8b64' }, 0, 0, 256, 1700, (a, b) => Math.abs(a - 128 - Math.sin(b * .009) * 26) < 84, 1.3))
  const via = new T.Mesh(new T.PlaneGeometry(4.6, 30), new T.MeshBasicMaterial({ map: cam, transparent: true })); via.rotation.x = -Math.PI / 2; via.position.set(3.4, F + .008, 1.9); group.add(via)
  // capilla
  const X = 3.4, Z = -15.4, W = 7.6, H = 5.1, D = 6
  const fachada = lienzo(608, 408, (x, R) => {
    const g = x.createLinearGradient(0, 0, 0, 408); g.addColorStop(0, '#fffaee'); g.addColorStop(1, '#eadfc6'); x.fillStyle = g; x.fillRect(0, 0, 608, 408)
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(150,120,80,${R() * .05})`; x.beginPath(); x.ellipse(R() * 608, R() * 408, 8 + R() * 50, 6 + R() * 20, R() * 3, 0, 7); x.fill() }
    piedras(x, R, q, -20, 340, 660, 80, () => true); piedras(x, R, q, -10, 0, 640, 408, (a) => a < 34 || a > 574, .9)
    const arco = (r: number) => { x.beginPath(); x.moveTo(304 - r, 408); x.lineTo(304 - r, 220); x.arc(304, 220, r, Math.PI, 0); x.lineTo(304 + r, 408); x.closePath() }
    arco(104); x.fillStyle = '#d2c3aa'; x.fill(); trazo(x, 4); x.lineWidth = 3; for (let i = 0; i <= 9; i++) { const a = Math.PI + (i * Math.PI) / 9; x.beginPath(); x.moveTo(304 + Math.cos(a) * 74, 220 + Math.sin(a) * 74); x.lineTo(304 + Math.cos(a) * 104, 220 + Math.sin(a) * 104); x.stroke() }
    arco(74); x.fillStyle = '#7a4a2a'; x.fill(); trazo(x, 4); x.save(); arco(74); x.clip(); x.strokeStyle = '#4e2d18'; x.lineWidth = 3; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(230 + i * 18.5, 130); x.lineTo(230 + i * 18.5, 408); x.stroke() } x.fillStyle = '#2f2018'; for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(242 + i * 25, 200 + r * 44, 4, 0, 7); x.fill() } x.restore()
    for (const a of [116, 492]) { x.fillStyle = '#d2c3aa'; x.fillRect(a - 32, 190, 64, 84); x.strokeRect(a - 32, 190, 64, 84); x.fillStyle = '#4d6a78'; x.fillRect(a - 20, 202, 40, 60); x.strokeRect(a - 20, 202, 40, 60); x.beginPath(); x.moveTo(a, 202); x.lineTo(a, 262); x.moveTo(a - 20, 232); x.lineTo(a + 20, 232); x.stroke() }
  })
  mueble(new T.BoxGeometry(W, H, D), mat(0xf2e8d2), [X, F + H / 2, Z]); plano(fachada, W, H, X, F + H / 2, Z + D / 2 + .02)
  const teja = lienzo(256, 256, (x) => { x.fillStyle = '#a9552f'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = ['#c4714a', '#b8623a', '#cf8058'][(i * 3 + j) % 3]; x.beginPath(); x.roundRect(i * 32 + 2, j * 32, 28, 30, [4, 4, 14, 14]); x.fill(); trazo(x, 2) } }); teja.wrapS = teja.wrapT = T.RepeatWrapping; teja.repeat.set(3, 2)
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.BoxGeometry(4.75, .22, D + .9), new T.MeshBasicMaterial({ map: teja })); o.position.set(X + s * 2.02, F + H + .95, Z); o.rotation.z = -s * .50; o.add(new T.Mesh(o.geometry, inkM)); group.add(o) }
  const pin = new T.Shape(); pin.moveTo(-W / 2, 0); pin.lineTo(W / 2, 0); pin.lineTo(0, 2.1); pin.closePath(); put(new T.ExtrudeGeometry(pin, { depth: .3, bevelEnabled: false }), mat(0xf8f0de), X, F + H, Z + D / 2 - .3)
  // espadaña con su campanilla
  const es = new T.Shape(); es.moveTo(-1.15, 0); es.lineTo(1.15, 0); es.lineTo(1.15, 2.1); es.lineTo(0, 3.1); es.lineTo(-1.15, 2.1); es.closePath(); const hu = new T.Path(); hu.moveTo(-.55, .35); hu.lineTo(-.55, 1.3); hu.absarc(0, 1.3, .55, Math.PI, 0, true); hu.lineTo(.55, .35); hu.closePath(); es.holes.push(hu)
  put(new T.ExtrudeGeometry(es, { depth: .7, bevelEnabled: false }), mat(0xf8f0de), X, F + H + 1.5, Z + D / 2 - .6)
  const cam2 = put(new T.LatheGeometry([[.01, .02], [.42, 0], [.27, .2], [.2, .5], [.01, .55]].map(([a, b]) => new T.Vector2(a, b)), 18).translate(0, -.6, 0), mat(0xc9964a, 'skin'), X, F + H + 3.1, Z + D / 2 - .25)
  let tc = 0; cada.push((dt) => { tc += dt; const u = tc % 34; cam2.rotation.z = u < 9 ? Math.sin(u * 4) * .35 * Math.sin((u / 9) * Math.PI) : 0 })
  const cruz = mat(0x4a3a30); put(new T.BoxGeometry(.12, 1.0, .12), cruz, X, F + H + 5.0, Z + D / 2 - .25); put(new T.BoxGeometry(.6, .12, .12), cruz, X, F + H + 5.15, Z + D / 2 - .25)
  // crucero de piedra
  const piedra = mat(0xb9ab94, 'skin'); [[2.4, .35, .17], [1.7, .35, .5], [1.05, .35, .85]].forEach(([w, h, y]) => mueble(new T.BoxGeometry(w, h, w), piedra, [-4.4, F + y, -10.6]))
  put(new T.CylinderGeometry(.16, .24, 3.2, 10), piedra, -4.4, F + 2.6, -10.6); put(new T.BoxGeometry(.3, 1.5, .3), piedra, -4.4, F + 4.8, -10.6); put(new T.BoxGeometry(1.2, .3, .3), piedra, -4.4, F + 4.95, -10.6)
  const HOJAS = calbotes ? ['#c98a35', '#b8632f', '#d9a53a', '#a5502c'] : romeria ? ['#7fae4a', '#93bd58', '#6b9a40'] : ['#7d9a45', '#96a94c', '#b8a63f', '#688a3f']
  arboles([[-8.8, -13.2, 1.3], [-12.6, -6.6, 1.2], [11.2, -12.4, 1.3], [13.6, -4.6, 1.2], [-2.6, -19.5, 1.25], [9.6, -20.5, 1.25]], { hojas: HOJAS, corteza: 0x6a5240, copa: [2.5, 1.45], alto: 5.4, cerca: 4, fruto: calbotes ? { tonos: ['#a9a04a', '#8f8a3c'], r: .12, n: 16 } : undefined })
  tapia(-17, -17.6, 3, 19)
  const luz = { cielo: '#dcecff', suelo: '#9a9558', h: 1.3, sol: '#ffeabf', k: 3, pos: [-6, 8, 7] as [number, number, number], contra: '#ffe0a0', env: .6, fondo: '#cbe3e2', niebla: '#dfe3c2' }
  ladera({ tonos: calbotes ? ['#b59a58', '#a07a42'] : romeria ? ['#98b858', '#7fa04a'] : ['#a7ad62', '#8b9a4e'], copas: HOJAS, z0: -21.5, alto: 13 }); sombrasDeNube(); aves(5, 5)
  if (romeria) {
    // farolillos entre los árboles, flores en la puerta, puesto, merienda y baile
    a.farolillos([[-12, 3.6, -9.6], [0, 3.9, -9.8], [12, 3.6, -9.6]], 1.0, 11, true); a.banderines([[-10, 4.2, -12.4], [X, F + H + 1.2, -12.3], [12, 4.2, -12.4]], .7, 14)
    a.flores(Array.from({ length: 44 }, (_, i): [number, number, number] => { const q = (i / 43) * Math.PI * 1.5 - Math.PI * .25; const c = Math.cos(q), n = Math.sin(q); return n < 0 ? [X + Math.sign(c) * 1.35, F + 2.35 + n * 3.0, Z + D / 2 + .2] : [X - c * -1.35, F + 2.35 + n * 1.35, Z + D / 2 + .2] }), undefined, .2)
    a.puesto(-7.2, -12.6, .5, ['#3f8a5a', '#fbf3df'], ['#d9a055', '#e9d9b8', '#c43a30']); vecino('pan', { a: '#6d5a78', b: '#c43a30', en: [-7.7, -13.6], mira: .5, gesto: 'charla' }); a.mesaLarga(9.0, -9.9, 3.8, '#fbf3df', ['#7a1f2e', '#d9a055', '#e9e2d0', '#b8693c'])
    vecino('pelo', { a: '#8c2f3a', b: '#33343d', en: [-3.2, -10.2], mira: .4, gesto: 'toca', lleva: ['flauta', 'tamboril', 'baqueta'] }); vecino('melena', { a: '#fbf3df', b: '#c43a30', en: [2.3, -9.6], mira: .6, gesto: 'baila', lleva: ['corona'] }); vecino('gorra', { a: '#f4eede', b: '#4d4a44', en: [4.2, -9.5], mira: -.6, gesto: 'baila', lleva: ['panuelo'] }); vecino('mono', { a: '#e3b23c', b: '#3f6b57', en: [-1.7, -11.2], mira: .3, gesto: 'pandereta', lleva: ['pandereta'] })
    vecino('boina', { a: '#4d5f78', en: [7.4, -9.0], mira: -.9, gesto: 'brinda' }); vecino('rizos', { a: '#7d4a63', b: '#54657a', en: [10.7, -8.9], mira: -1.0, gesto: 'charla' }); vecino('quinta', { a: '#c76a86', b: '#fbf3df', chico: true, en: [-5, -8.8], paso: 1.4, lleva: ['corona'], plan: [{ ir: [5.6, -8.5] }, { espera: 3, gesto: 'baila', mira: -.4 }, { ir: [-6, -8.7] }, { espera: 2, gesto: 'saluda', mira: .5 }] })
    // romeros que suben por el camino con el estandarte
    vecino('traje', { a: '#4a5a66', b: '#2f5a7a', en: [3.4, -11.6], mira: 0, gesto: 'vara', lleva: ['bandera', 'medalla'] })
    maleza(160, ['#86a84a', '#9cbf5a', '#789a42', '#b4cc70'], ['#fff6dc', '#f2c738', '#d9483a', '#b58ac0']); ambiente([[3.2, -9, 5], [-7, -11, 4.5]], { borde: .26, oscuro: '60,40,24' }); nubes([[-15, 6.4, 8], [12, 7, 7]]); a.cae(30, 'petalos', [22, 9, 9, F, -10]); motas(20, 0xffe9ae, .15, [20, 6, 9, -2, -7], .06)
    return aOtraHora(cierra(luz), t, HORAS.tarde)
  }
  if (calbotes) {
    // la lumbre, con la sartén agujereada y las castañas saltando
    const LX = -2.9, LZ = -9.4, hierro = mat(0x3a3634); a.hoguera(LX, F, LZ, .95); a.humo(LX, F + 2.6, LZ - .2, 1.1)
    for (const g of [0, 2.09, 4.19]) { const p = put(new T.CylinderGeometry(.05, .06, 3.9, 6).translate(0, 1.9, 0), hierro, LX + Math.sin(g) * 1.35, F, LZ + Math.cos(g) * 1.35); p.rotation.set(-Math.cos(g) * .36, 0, Math.sin(g) * .36) } put(new T.CylinderGeometry(.02, .02, 1.7, 4), hierro, LX, F + 2.9, LZ, 1, false); put(t.lathe([[.01, 0], [.62, 0], [.80, .20], [.74, .20], [.01, .06]], 24), hierro, LX, F + 1.95, LZ)
    const n = 22, cast = new T.InstancedMesh(new T.SphereGeometry(.115, 8, 6).scale(1, .8, 1), mat(0x7a4526), n), o = new T.Object3D(); cast.frustumCulled = false; group.add(cast); let r = 0
    cada.push((dt) => { r += dt; for (let i = 0; i < n; i++) { const g = i * 2.4, q = Math.sqrt(i / n) * .62, s = Math.max(0, Math.sin(r * 2.6 + i * 1.9) - .72) * 1.5; o.position.set(LX + Math.cos(g) * q, F + 2.10 + s, LZ + Math.sin(g) * q); o.rotation.set(r * 2 * (s > 0 ? 1 : 0) + i, i, 0); o.updateMatrix(); cast.setMatrixAt(i, o.matrix) } cast.instanceMatrix.needsUpdate = true })
    vecino('calvo', { a: '#a8402c', b: '#5a4a38', en: [-4.7, -9.8], mira: 1.4, gesto: 'remueve', lleva: ['puntero', 'bufanda-verde'] }); vecino('melena', { a: '#3f6b57', b: '#6d3a44', en: [-3.4, -11.3], mira: .3, gesto: 'calienta', lleva: ['bufanda'] }); vecino('quinto', { a: '#d9a63a', b: '#3f6688', chico: true, en: [-1.5, -10.6], mira: -.7, gesto: 'calienta', lleva: ['lana-azul'] }); vecino('quinta', { a: '#c76a86', chico: true, en: [1.9, -8.9], paso: 1.2, lleva: ['lana'], plan: [{ espera: 4, gesto: 'llena', mira: .6 }, { ir: [5.8, -9.3] }, { espera: 4, gesto: 'llena', mira: .2 }, { ir: [1.9, -8.9] }] })
    vecino('boina', { a: '#6f5a3e', en: [4.4, -10.0], mira: -.7, gesto: 'brinda', lleva: ['bufanda'] }); vecino('rizos', { a: '#6d5a78', b: '#54657a', en: [6.3, -9.9], mira: -.9, gesto: 'charla' }); vecino('pan', { a: '#8a9bb0', b: '#7a2f28', en: [9.4, -9.2], mira: 2.2, gesto: 'llena' }); vecino('pelo', { a: '#8c2f3a', b: '#33343d', en: [-9.2, -9.8], mira: .9, gesto: 'zambomba', lleva: ['zambomba', 'bufanda'] })
    a.cestos([[3.0, -8.6, 1.0], [7.6, -8.6, 1.05], [-6.4, -8.6, 1.05], [10.4, -10.2, 1.1]], ['#7a4526', '#5f3520', '#8f5a30'], .13); a.sacos([[5.6, F, -11.3], [-7.6, F, -10.6], [-8.4, F, -11.0]])
    // erizos y castañas por el suelo
    many(new T.IcosahedronGeometry(.17, 1), mat(0xffffff), Array.from({ length: 50 }, (_, i): Copia => [[(N(i, 1) - .5) * 24, F + .1, -7 - N(i, 2) * 7], [i, i, 0], [1, .8, 1], ['#a9a04a', '#7a4526', '#8f8a3c', '#6b3a20'][i % 4]]), false)
    maleza(120, ['#a5843f', '#b8913f', '#94893f', '#c9a55a']); ambiente([[LX, LZ + .4, 6]], { foco: '255,160,70', borde: .36, oscuro: '60,30,16' }); nubes([[-15, 6.4, 8]]); a.cae(64, 'hojas', [26, 9, 11, F, -9]); motas(16, 0xffc873, .14, [18, 6, 8, -2, -8], .14)
    return aOtraHora(cierra(luz), t, HORAS.otono)
  }
  vecino('pan', { a: '#6d5a78', b: '#3f3a44', en: [2.2, -11], mira: 2.9, gesto: 'quieto' }); vecino('boina', { a: '#4d5f78', en: [7.6, -10.8], mira: -1.2, gesto: 'charla' }); vecino('mono', { a: '#c0694a', b: '#5d6b44', en: [6.1, -10.4], mira: 1.5, gesto: 'charla' })
  vecino('calvo', { a: '#e4dcc8', b: '#5a6f86', en: [12, -8.4], paso: .85, plan: [{ ir: [4.2, -8.8] }, { ir: [3.4, -11.4] }, { espera: 8, mira: 3.1 }, { ir: [-1.6, -9.8] }, { espera: 6, gesto: 'charla', mira: -1.8 }, { ir: [-11, -9] }, { espera: 5 }, { ir: [12, -8.4] }] })
  vecino('melena', { a: '#c98f3c', b: '#7a2f3a', en: [-10.4, -10.4], paso: .85, plan: [{ espera: 4 }, { ir: [-2.9, -10.4] }, { espera: 9, gesto: 'charla', mira: 1.4 }, { ir: [3.2, -11.6] }, { espera: 7, mira: 3.1 }, { ir: [-10.4, -10.4] }] })
  pasta('oveja', -6.4, -15.4, 3); pasta('cabra', 9.6, -15.6, 5); vecino('gato', { en: [5.9, -11.8], mira: -.4, escala: .85 })
  maleza(130, ['#8fa048', '#a9ad55', '#7a8f42', '#c4a05a'], ['#fff6dc', '#e9b93a', '#c98a4a']); ambiente([], { borde: .22, oscuro: '60,50,20' }); nubes([[-15, 6.4, 8], [12, 7, 7]]); a.cae(26, 'hojas', [26, 9, 9, F, -10])
  motas(12, 0xfff3c0, .14, [20, 5, 8, -2, -7], .05)
  return cierra(luz)
}
