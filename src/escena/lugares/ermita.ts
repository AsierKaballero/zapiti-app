import * as T from 'three'
import { F, lienzo, piedras, trazo, type Copia, type Taller } from '../taller'

/** La ermita: capilla encalada entre castaños, con romeros que suben por el camino. */
export function ermita({ N, mat, put, many, mueble, plano, vecino, motas, cielo, nubes, aves, arboles, tapia, pasta, prado, cada, group, halo, inkM, ambiente, maleza, ladera, sombrasDeNube, cierra }: Taller) {
  cielo('#8fcbe4', '#fff2cc', () => {}, true)
  prado('#a7ad62', ['#96a052', '#bdb872', '#c4a05a', '#87984c'], '#6f8440', ['#fff6dc', '#e9b93a', '#c98a4a'])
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
  for (const s of [-1, 1]) { const t = new T.Mesh(new T.BoxGeometry(4.75, .22, D + .9), new T.MeshBasicMaterial({ map: teja })); t.position.set(X + s * 2.02, F + H + .95, Z); t.rotation.z = -s * .50; t.add(new T.Mesh(t.geometry, inkM)); group.add(t) }
  const pin = new T.Shape(); pin.moveTo(-W / 2, 0); pin.lineTo(W / 2, 0); pin.lineTo(0, 2.1); pin.closePath(); put(new T.ExtrudeGeometry(pin, { depth: .3, bevelEnabled: false }), mat(0xf8f0de), X, F + H, Z + D / 2 - .3)
  // espadaña con su campanilla
  const es = new T.Shape(); es.moveTo(-1.15, 0); es.lineTo(1.15, 0); es.lineTo(1.15, 2.1); es.lineTo(0, 3.1); es.lineTo(-1.15, 2.1); es.closePath(); const hu = new T.Path(); hu.moveTo(-.55, .35); hu.lineTo(-.55, 1.3); hu.absarc(0, 1.3, .55, Math.PI, 0, true); hu.lineTo(.55, .35); hu.closePath(); es.holes.push(hu)
  put(new T.ExtrudeGeometry(es, { depth: .7, bevelEnabled: false }), mat(0xf8f0de), X, F + H + 1.5, Z + D / 2 - .6)
  const cam2 = put(new T.LatheGeometry([[.01, .02], [.42, 0], [.27, .2], [.2, .5], [.01, .55]].map(([a, b]) => new T.Vector2(a, b)), 18).translate(0, -.6, 0), mat(0xc9964a, 'skin'), X, F + H + 3.1, Z + D / 2 - .25)
  let t = 0; cada.push((dt) => { t += dt; const u = t % 34; cam2.rotation.z = u < 9 ? Math.sin(u * 4) * .35 * Math.sin((u / 9) * Math.PI) : 0 })
  const cruz = mat(0x4a3a30); put(new T.BoxGeometry(.12, 1.0, .12), cruz, X, F + H + 5.0, Z + D / 2 - .25); put(new T.BoxGeometry(.6, .12, .12), cruz, X, F + H + 5.15, Z + D / 2 - .25)
  // crucero de piedra
  const piedra = mat(0xb9ab94, 'skin'); [[2.4, .35, .17], [1.7, .35, .5], [1.05, .35, .85]].forEach(([w, h, y]) => mueble(new T.BoxGeometry(w, h, w), piedra, [-4.4, F + y, -10.6]))
  put(new T.CylinderGeometry(.16, .24, 3.2, 10), piedra, -4.4, F + 2.6, -10.6); put(new T.BoxGeometry(.3, 1.5, .3), piedra, -4.4, F + 4.8, -10.6); put(new T.BoxGeometry(1.2, .3, .3), piedra, -4.4, F + 4.95, -10.6)
  // farolillos de la romería, colgados entre los árboles
  const luces: Copia[] = [], hilo: T.Vector3[] = []; for (let i = 0; i <= 22; i++) { const x = -11 + i, y = 3.2 - Math.sin(((i % 11) / 11) * Math.PI) * 1.0; hilo.push(new T.Vector3(x, y + .22, -9.6)); if (i % 11) luces.push([[x, y, -9.6], [0, 0, 0], [1, 1.15, 1], ['#d9483a', '#efc03a', '#4f9a5a', '#4a86b8'][i % 4]]) }
  put(new T.TubeGeometry(new T.CatmullRomCurve3(hilo), 60, .025, 4), mat(0x3a2a1e), 0, 0, 0, 1, false); many(new T.SphereGeometry(.19, 12, 10), mat(0xffffff), luces)
  const brillo = [-7.5, -3, 3, 8].map((x) => { const h = halo(x, 2.5, -9.4, 2.6); h.material.opacity = 0; group.add(h); return h })
  arboles([[-8.8, -13.2, 1.3], [-12.6, -6.6, 1.2], [11.2, -12.4, 1.3], [13.6, -4.6, 1.2], [-2.6, -19.5, 1.25], [9.6, -20.5, 1.25]], { hojas: ['#7d9a45', '#96a94c', '#b8a63f', '#688a3f'], corteza: 0x6a5240, copa: [2.5, 1.45], alto: 5.4, cerca: 4 })
  tapia(-17, -17.6, 3, 19)
  vecino('pan', { a: '#6d5a78', b: '#3f3a44', en: [2.2, -11], mira: 2.9, gesto: 'quieto' }); vecino('boina', { a: '#4d5f78', en: [7.6, -10.8], mira: -1.2, gesto: 'charla' }); vecino('mono', { a: '#c0694a', b: '#5d6b44', en: [6.1, -10.4], mira: 1.5, gesto: 'charla' })
  vecino('calvo', { a: '#e4dcc8', b: '#5a6f86', en: [12, -8.4], paso: .85, plan: [{ ir: [4.2, -8.8] }, { ir: [3.4, -11.4] }, { espera: 8, mira: 3.1 }, { ir: [-1.6, -9.8] }, { espera: 6, gesto: 'charla', mira: -1.8 }, { ir: [-11, -9] }, { espera: 5 }, { ir: [12, -8.4] }] })
  vecino('melena', { a: '#c98f3c', b: '#7a2f3a', en: [-10.4, -10.4], paso: .85, plan: [{ espera: 4 }, { ir: [-2.9, -10.4] }, { espera: 9, gesto: 'charla', mira: 1.4 }, { ir: [3.2, -11.6] }, { espera: 7, mira: 3.1 }, { ir: [-10.4, -10.4] }] })
  pasta('oveja', -6.4, -15.4, 3); pasta('cabra', 9.6, -15.6, 5); vecino('gato', { en: [5.9, -11.8], mira: -.4, escala: .85 })
  ladera({ tonos: ['#a7ad62', '#8b9a4e'], copas: ['#7d9a45', '#96a94c', '#b8a63f', '#688a3f'], z0: -21.5, alto: 13 })
  maleza(130, ['#8fa048', '#a9ad55', '#7a8f42', '#c4a05a'], ['#fff6dc', '#e9b93a', '#c98a4a']); ambiente([], { borde: .22, oscuro: '60,50,20' }); sombrasDeNube()
  aves(5, 5); nubes([[-15, 6.4, 8], [12, 7, 7]])
  // hojas que caen
  const n = 26, hojas = new T.InstancedMesh(new T.CircleGeometry(.1, 5), new T.MeshBasicMaterial({ side: T.DoubleSide }), n), o = new T.Object3D(); hojas.frustumCulled = false
  for (let i = 0; i < n; i++) hojas.setColorAt(i, new T.Color(['#c99a3a', '#b8703a', '#a8a043'][i % 3])); group.add(hojas); let th = 0
  cada.push((dt) => { th += dt; for (let i = 0; i < n; i++) { const y = 5 - ((th * .45 + N(i, 1) * 8.4) % 8.4); o.position.set((N(i, 2) - .5) * 26 + Math.sin(th + i) * .5, y, -6 - N(i, 3) * 9); o.rotation.set(th * 1.3 + i, th + i * 2, 0); o.updateMatrix(); hojas.setMatrixAt(i, o.matrix) } hojas.instanceMatrix.needsUpdate = true })
  motas(12, 0xfff3c0, .14, [20, 5, 8, -2, -7], .05)
  return { ...cierra({ cielo: '#dcecff', suelo: '#9a9558', h: 1.3, sol: '#ffeabf', k: 3, pos: [-6, 8, 7], contra: '#ffe0a0', env: .6, fondo: '#cbe3e2', niebla: '#dfe3c2' }), noche: () => brillo.forEach((h) => { h.material.opacity = .9 }) }
}
