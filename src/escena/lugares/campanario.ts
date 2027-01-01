import * as T from 'three'
import { F, lienzo, piedras, pueblo, type Copia, type Taller } from '../taller'

/** El campanario: la mesa en lo alto de la torre, entre campanas, con los tejados del pueblo a los pies. */
export function campanario({ N, mat, put, many, lathe, mueble, suelo, vecino, motas, cielo, nubes, aves, cada, group, inkM, ambiente, rincon, rayo, cierra }: Taller) {
  cielo('#86c8ea', '#fff3cc', (x) => pueblo(x, 700, 330), true, -3)
  const q = { piedra: ['#cdb596', '#bda584', '#d9c4a6', '#b19878'], junta: '#8f7656' }
  suelo(lienzo(256, 256, (x, R) => { x.fillStyle = '#9c8464'; x.fillRect(0, 0, 256, 256); piedras(x, R, { ...q, junta: '#a08a6a' }, -20, 0, 300, 260, () => true, .82) }), [7, 8], 27, 32).position.z = 4
  const muro = lienzo(512, 512, (x, R) => { x.fillStyle = q.junta; x.fillRect(0, 0, 512, 512); piedras(x, R, q, -20, 0, 560, 540, () => true, 1.25) }); muro.wrapS = muro.wrapT = T.RepeatWrapping; muro.repeat.set(.1, .1)
  const cara = new T.MeshBasicMaterial({ map: muro }), canto = mat(0xb39a78, 'skin')
  /** Muro con arcos abiertos; `centros` son sus ejes y `r`, el radio. */
  const arcada = (w: number, centros: number[], r: number) => {
    const h = 13, s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath()
    for (const c of centros) { const a = new T.Path(); a.moveTo(c - r, 2.5); a.lineTo(c - r, 6.6); a.absarc(c, 6.6, r, Math.PI, 0, true); a.lineTo(c + r, 2.5); a.closePath(); s.holes.push(a) }
    const g = new T.Group(), geo = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 16 }); g.add(new T.Mesh(geo, [cara, canto]))
    for (const c of centros) {
      // dovelas y repisa
      const d: [number, number, number, number][] = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; d.push([c + Math.cos(a) * (r + .22), 6.6 + Math.sin(a) * (r + .22), 1.02, a]) }
      const im = new T.InstancedMesh(new T.BoxGeometry(.52, .71, .22), mat(0xdcc8aa, 'skin'), d.length), li = new T.InstancedMesh(im.geometry, inkM, d.length), o = new T.Object3D()
      d.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.z = a; o.updateMatrix(); im.setMatrixAt(i, o.matrix); li.setMatrixAt(i, o.matrix) }); g.add(im, li)
      const rep = new T.Mesh(new T.BoxGeometry(r * 2 + .7, .3, 1.5), mat(0xd2bd9c, 'skin')); rep.position.set(c, 2.42, .55); rep.add(new T.Mesh(rep.geometry, inkM)); g.add(rep)
    }
    group.add(g); return g
  }
  arcada(26, [-7.6, 0, 7.6], 2.15).position.set(0, F, -11.6)
  const izq = arcada(26, [-6.4, 1.4], 2.15); izq.position.set(-12.6, F, 2); izq.rotation.y = Math.PI / 2
  const der = arcada(26, [6.4, -1.4], 2.15); der.position.set(12.6, F, 2); der.rotation.y = -Math.PI / 2
  // campanas colgadas de su yugo, en los arcos
  const bronce = mat(0xc9964a, 'skin'), perfil = lathe([[.01, .1], [.95, -.05], [1.1, -.16], [1.16, -.05], [.95, .12], [.72, .55], [.62, 1.1], [.42, 1.45], [.01, 1.5]], 28), yugo = mat(0x6b4226, 'wood')
  const campanas = [[-7.6, 3.05, 1.0], [0, 3.3, 1.16], [7.6, 3.05, 1.0]].map(([x, y, s], i) => {
    const g = new T.Group(); g.position.set(x, y + 1.7 * s, -11.05); g.scale.setScalar(s)
    const c = new T.Mesh(perfil, bronce); c.position.y = -1.75; c.add(new T.Mesh(perfil, inkM))
    const aro = new T.Mesh(new T.TorusGeometry(.8, .045, 6, 28), mat(0x8a6027)); aro.rotation.x = Math.PI / 2; aro.position.y = -1.32
    const badajo = new T.Mesh(new T.SphereGeometry(.2, 12, 10), mat(0x4a3a2c)); badajo.position.y = -2.0
    const y2 = new T.Mesh(new T.BoxGeometry(1.5, .55, .5), yugo); y2.add(new T.Mesh(y2.geometry, inkM)); const eje = new T.Mesh(new T.CylinderGeometry(.09, .09, 4.1 / s, 8), mat(0x3a3634)); eje.rotation.z = Math.PI / 2; eje.position.y = .1
    g.add(c, aro, badajo, y2, eje); group.add(g); return { g, badajo, i }
  })
  // cada tanto, una campana se mece despacio
  let t = 0; cada.push((dt) => { t += dt; for (const { g, badajo, i } of campanas) { const u = (t + 9 - i * 14 + 42) % 42, a = u < 13 ? Math.sin(u * 2.1) * .20 * Math.sin((u / 13) * Math.PI) : Math.sin(t * .7 + i) * .012; g.rotation.x = a; badajo.position.z = -a * 1.6 } })
  // cuerda del campanero
  put(new T.CylinderGeometry(.05, .05, 6.2, 6), mat(0xd9c08a), -4.4, F + 7.0, -10.2); put(new T.SphereGeometry(.13, 10, 8), mat(0xb5301f), -4.4, F + 3.9, -10.2)
  // tejados y calles abajo
  const casas: Copia[] = [], tejas: Copia[] = [], muros = ['#f5ead2', '#ecd9b4', '#e2cda6', '#f9f1df']
  for (let i = 0; i < 46; i++) { const x = (N(i, 1) - .5) * 54, z = -17 - N(i, 2) * 17, w = 2.2 + N(i, 3) * 2, h = 2 + N(i, 4) * 1.8, y = -7.4 + (-z - 17) * .24, a = (N(i, 5) - .5) * .7; casas.push([[x, y + h / 2, z], [0, a, 0], [w, h, 2.4], muros[(N(i, 6) * 4) | 0]]); tejas.push([[x, y + h + .42, z], [0, a, 0], [w * 1.12, .95, 2.9], ['#b8623a', '#a9552f', '#c4714a'][(N(i, 7) * 3) | 0]]) }
  many(new T.BoxGeometry(1, 1, 1), mat(0xffffff), casas)
  const tejado = new T.CylinderGeometry(.5, .5, 1, 3, 1).toNonIndexed(); tejado.rotateZ(Math.PI / 2); tejado.rotateX(-Math.PI / 2); tejado.computeBoundingBox(); const bb = tejado.boundingBox!; tejado.translate(0, -(bb.min.y + bb.max.y) / 2, 0).scale(1, 1 / (bb.max.y - bb.min.y), 1 / (bb.max.z - bb.min.z)); tejado.computeVertexNormals(); many(tejado, mat(0xffffff), tejas)
  suelo(lienzo(64, 64, (x) => { x.fillStyle = '#b9b27a'; x.fillRect(0, 0, 64, 64) }), [1, 1], 120, 70, -7.6).position.z = -20
  // nido de cigüeña sobre el pretil
  const ramas: Copia[] = Array.from({ length: 46 }, (_, i) => { const a = N(i, 1) * 6.283; return [[4.0 + Math.cos(a) * .62, F + 2.95 + N(i, 3) * .34, -10.35 + Math.sin(a) * .5], [N(i, 4) * .5, -a + 1.2 + N(i, 6), .2 - N(i, 5) * .4], [1, 1, 1], ['#8a6a45', '#6f5236', '#a58457'][i % 3]] })
  mueble(new T.BoxGeometry(1.7, 2.8, 1.4), canto, [4.0, F + 1.4, -10.35]); many(new T.CylinderGeometry(.035, .045, .95, 5), mat(0xffffff), ramas)
  vecino('ciguena', { en: [4.0, -10.35], suelo: F + 3.1, mira: -.35, escala: .8 })
  vecino('boina', { a: '#5d6f55', en: [-5.2, -9.7], mira: 1.2, gesto: 'coge' })
  vecino('rizos', { a: '#a8584a', b: '#54657a', en: [8.6, -9.6], paso: .8, plan: [{ espera: 9, gesto: 'quieto', mira: 2.9 }, { ir: [5.9, -8.4] }, { espera: 5, gesto: 'charla', mira: -.7 }, { ir: [10.4, -5.4] }, { espera: 8, mira: 1.6 }, { ir: [8.6, -9.6] }] })
  vecino('gorra', { a: '#6b7a86', b: '#5a4a38', en: [-10.4, -6], paso: .8, plan: [{ espera: 8, mira: -1.6 }, { ir: [-9.4, -9.4] }, { espera: 9, mira: 3 }, { ir: [-10.4, -6] }] })
  ambiente([[-7.6, -8, 4], [0, -8, 4], [7.6, -8, 4]], { foco: '255,240,190', borde: .5 }); rincon(26, 2.2, [0, F + .025, -9.5], [Math.PI / 2, 0, Math.PI], .5); rincon(26, 3, [0, F + 1.5, -10.55], [0, 0, 0], .42)
  for (const x of [-7.6, 0, 7.6]) rayo([x - 1.2, F + 7.5, -10.4], [x + 1.6, F, -4.5], 3.4, .16)
  aves(8, 5.4, -18); nubes([[-12, 5.4, 9], [6, 7, 7], [22, 6, 10]]); motas(12, 0xfffbe0, .13, [20, 8, 8, -2, -7], .06)
  return cierra({ cielo: '#e2f1ff', suelo: '#b59a78', h: 1.3, sol: '#fff0cc', k: 2.9, pos: [-5, 9, 8], contra: '#ffe2a8', env: .6, fondo: '#bfe0ec', niebla: '#d6e2d6' })
}
