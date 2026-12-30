import * as T from 'three'
import { detail, outline, softRamp, textura, type Clase } from './materiales'
import { Vecino, type Opciones, type Tipo } from './vecino'

/** Colores y herramientas con las que se montan los escenarios. */
export const TINTA = '#2a1710'
export const PAL = {
  cal: '#ecd3a6', cal2: '#dcbd8b', piedra: ['#c9a87c', '#b8966b', '#d6b78c', '#ad8a60'], junta: '#8a6844', viga: '#8a5230',
  monte: ['#b2bf90', '#8fa96a', '#6b8f4c'], olivo: '#3f6d36', tapete: 0x37805a, mesa: 0x9a5a2c,
}
export type Colores = Pick<typeof PAL, 'piedra' | 'junta'>
/** Suelo de todos los escenarios; el tablero de la mesa está a la altura 0. */
export const F = -3.45

type Trio = [number, number, number]
type Azar = () => number
/** Posición, giro, escala y color de cada copia. */
export type Copia = [Trio, Trio?, Trio?, string?]
export type Lienzo = CanvasRenderingContext2D

export interface Luz { cielo: string; suelo: string; h: number; sol: string; k: number; pos: Trio; contra: string; env: number; fondo: string; niebla: string }
export interface Escenario { group: T.Group; luz: Luz; update: (dt: number) => void }

export function lienzo(w: number, h: number, draw: (x: Lienzo, R: Azar) => void): T.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  let s = 7; draw(c.getContext('2d')!, () => (s = (s * 16807) % 2147483647) / 2147483647); return textura(c)
}
export const trazo = (x: Lienzo, w: number) => { x.strokeStyle = TINTA; x.lineWidth = w; x.stroke() }
/** Mampostería: `dentro` dice dónde asoma la piedra. */
export function piedras(x: Lienzo, R: Azar, p: Colores, X: number, Y: number, w: number, h: number, dentro: (a: number, b: number) => boolean, k = 1) {
  for (let y = Y; y < Y + h; y += 38 * k) for (let q = X - R() * 40; q < X + w;) {
    const l = (44 + R() * 54) * k
    if (dentro(q + l / 2, y + 19)) {
      x.fillStyle = p.junta; x.beginPath(); x.roundRect(q - 3, y - 3, l + 6, 38 * k + 4, 12); x.fill()
      x.fillStyle = p.piedra[(R() * 4) | 0]; x.beginPath(); x.roundRect(q + 1, y + 1, l - 3, 38 * k - 5, 11); x.fill(); trazo(x, 2.5)
      x.save(); x.beginPath(); x.roundRect(q + 1, y + 1, l - 3, 38 * k - 5, 11); x.clip()
      x.fillStyle = 'rgba(60,34,12,.20)'; x.beginPath(); x.roundRect(q - 6, y + 24 * k, l + 12, 30 * k, 14); x.fill()
      x.fillStyle = 'rgba(255,244,214,.34)'; x.beginPath(); x.roundRect(q + 6, y + 4, l - 16, 7 * k, 4); x.fill()
      x.fillStyle = 'rgba(70,40,16,.22)'; for (let n = 0; n < 7; n++) { x.beginPath(); x.arc(q + R() * l, y + R() * 34 * k, .8 + R() * 1.7, 0, 7); x.fill() }
      x.restore()
    }
    q += l
  }
}
/** Pueblo a lo lejos, con su torre. */
export function pueblo(x: Lienzo, X: number, Y: number) {
  x.fillStyle = '#f7efe0'; for (let n = 0; n < 13; n++) x.fillRect(X + n * 13, Y - (n % 4) * 5, 11, 12)
  x.fillStyle = '#b8623a'; for (let n = 0; n < 13; n++) x.fillRect(X - 1 + n * 13, Y - 4 - (n % 4) * 5, 13, 4)
  x.fillStyle = '#e8d6b4'; x.fillRect(X + 76, Y - 34, 10, 40)
}
const halos = () => lienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,140,.8)'); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128) })

export type Taller = ReturnType<typeof taller>
export function taller() {
  const group = new T.Group(), vivos: Vecino[] = [], cada: ((dt: number) => void)[] = [], cielos: T.MeshBasicMaterial[] = []
  const inkM = outline(.025), luzHalo = halos()
  /** Azar fijo: el escenario sale siempre igual. */
  const N = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) }
  const mat = (color: T.ColorRepresentation, kind?: Clase) => { const m = new T.MeshToonMaterial({ color, gradientMap: softRamp }); return kind ? detail(m, kind, { ao: false, bump: kind === 'wood' ? 1.1 : .7, rim: .12 }) : m }
  const put = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, s = 1, linea = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.setScalar(s); if (linea) o.add(new T.Mesh(g, inkM)); group.add(o); return o }
  const many = (g: T.BufferGeometry, m: T.Material, list: Copia[], linea: boolean | T.Material = true) => {
    const a = [new T.InstancedMesh(g, m, list.length)], o = new T.Object3D(), c = new T.Color()
    if (linea) a.push(new T.InstancedMesh(g, linea === true ? inkM : linea, list.length))
    list.forEach(([pos, rot = [0, 0, 0], sc = [1, 1, 1], col], i) => { o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...sc); o.updateMatrix(); a.forEach((q) => q.setMatrixAt(i, o.matrix)); if (col) a[0].setColorAt(i, c.set(col)) })
    a.forEach((q) => { q.frustumCulled = false }); group.add(...a); return a
  }
  const lathe = (pts: [number, number][], n = 24) => new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n)
  const jarra = lathe([[.01, 0], [.34, 0], [.46, .25], [.62, .7], [.60, 1.05], [.36, 1.4], [.25, 1.55], [.27, 1.75], [.36, 1.85], [.30, 1.86], [.2, 1.7]])
  const barro = mat(0xb8693c, 'skin'), madera = mat(PAL.mesa, 'wood')
  const plano = (map: T.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map })); m.position.set(x, y, z); m.rotation.y = ry; group.add(m); return m }
  const suelo = (map: T.Texture, rep: [number, number], w = 46, d = 44, y = F) => { map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(...rep); const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, 5); group.add(m); return m }
  const vecino = (tipo: Tipo, o: Opciones) => { const v = new Vecino(tipo, { suelo: F, ...o }); group.add(v.obj); vivos.push(v); return v }
  /** Polvo, polen o luciérnagas. `caja`: ancho, alto, fondo, base y centro en profundidad. */
  const motas = (n: number, color: number, size: number, caja: [number, number, number, number, number], vel: number) => {
    const g = new T.BufferGeometry(), a = new Float32Array(n * 3), [w, h, d, base, z] = caja
    for (let i = 0; i < n; i++) a.set([(N(i, 1) - .5) * w, base + N(i, 2) * h, z + (N(i, 3) - .5) * d], i * 3)
    g.setAttribute('position', new T.BufferAttribute(a, 3))
    const m = new T.Points(g, new T.PointsMaterial({ color, size, transparent: true, opacity: .5, depthWrite: false, map: luzHalo })); m.frustumCulled = false; group.add(m)
    let t = 0
    cada.push((dt) => { t += dt; for (let i = 0; i < n; i++) { a[i * 3] += Math.sin(t * .5 + i) * dt * .12; const y = a[i * 3 + 1] + vel * dt; a[i * 3 + 1] = y > base + h ? base : y < base ? base + h : y } g.attributes.position.needsUpdate = true })
  }
  const halo = (x: number, y: number, z: number, s: number) => { const h = new T.Sprite(new T.SpriteMaterial({ map: luzHalo, depthWrite: false, opacity: .7 })); h.position.set(x, y, z); h.scale.setScalar(s); return h }
  /** Lámpara de techo que se mece. Devuelve su resplandor. */
  const lampara = (x: number, z: number, alto: number, s = 1) => {
    const g = new T.Group(); g.position.set(x, 9.5, z)
    const c = new T.Mesh(new T.CylinderGeometry(.03, .03, alto), new T.MeshBasicMaterial({ color: 0x2a1a10 })); c.position.y = -alto / 2
    const pg = lathe([[.12, .5], [.2, .42], [.78, 0], [.72, 0], [.1, .38]]), pm = mat(0x3c6b57); pm.side = T.DoubleSide
    const pant = new T.Mesh(pg, pm); pant.position.y = -alto - .45; pant.add(new T.Mesh(pg, inkM))
    const b = new T.Mesh(new T.SphereGeometry(.2, 14, 10), new T.MeshBasicMaterial({ color: 0xfff0b8, fog: false })); b.position.y = -alto - .5
    const h = halo(0, -alto - .6, .2, 3.4 * s); g.add(c, pant, b, h); group.add(g)
    const f = N(x, z) * 6; let t = 0; cada.push((dt) => { t += dt; g.rotation.z = Math.sin(t * .8 + f) * .03 }); return h
  }
  const mueble = (g: T.BufferGeometry, m: T.Material, o: Trio) => put(g, m, ...o)

  /** Cielo y sierra que rodean la vista. `delante` pinta lo que haya a lo lejos. */
  const cielo = (arriba: string, abajo: string, delante: (x: Lienzo, R: Azar) => void = () => {}, jalama = false, y = .4) => {
    const map = lienzo(2048, 512, (x, R) => {
      const g = x.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, arriba); g.addColorStop(1, abajo); x.fillStyle = g; x.fillRect(0, 0, 2048, 512)
      if (jalama) { x.fillStyle = '#a9b8b4'; x.beginPath(); x.moveTo(560, 420); x.bezierCurveTo(760, 300, 860, 170, 985, 150); x.bezierCurveTo(1090, 145, 1180, 250, 1480, 420); x.fill(); trazo(x, 2.5); x.strokeStyle = 'rgba(70,90,90,.35)'; x.lineWidth = 3; for (const [a, b, c, d] of [[960, 170, 880, 290], [1010, 175, 1010, 300], [1060, 190, 1130, 300]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke() } }
      PAL.monte.forEach((m, i) => {
        x.fillStyle = m; x.beginPath(); x.moveTo(0, 512); for (let q = 0; q <= 2048; q += 8) x.lineTo(q, 262 + i * 50 - Math.sin(q * .006 + i * 2.1) * 34 - Math.sin(q * .017 + i) * 12); x.lineTo(2048, 512); x.fill(); trazo(x, 2.5)
        for (let n = 0; n < 46 + i * 20; n++) { const a = R() * 2048, b = 300 + i * 52 + R() * 34, t = 3 + i * 2; x.fillStyle = PAL.olivo; x.globalAlpha = .55 + i * .15; x.beginPath(); x.ellipse(a, b, t * 1.3, t, 0, 0, 7); x.fill(); x.globalAlpha = 1 }
      })
      delante(x, R)
    })
    const m = new T.MeshBasicMaterial({ map, side: T.BackSide, fog: false }), cil = new T.Mesh(new T.CylinderGeometry(44, 44, 34, 48, 1, true, Math.PI * .5, Math.PI), m)
    cil.position.set(0, y, 6); group.add(cil); cielos.push(m)
  }
  const nubes = (sitios: Trio[]) => {
    const map = lienzo(256, 128, (x) => { x.fillStyle = 'rgba(255,252,240,.9)'; for (const [a, b, r] of [[70, 80, 30], [110, 60, 40], [155, 66, 36], [192, 84, 26], [130, 88, 34]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() } x.clearRect(0, 100, 256, 28) })
    for (const [x, y, s] of sitios) { const q = new T.Sprite(new T.SpriteMaterial({ map, fog: false, depthWrite: false, opacity: .85 })); q.position.set(x, y, -33); q.scale.set(s, s / 2, 1); group.add(q); cada.push((dt) => { q.position.x += dt * .22; if (q.position.x > 32) q.position.x = -32 }) }
  }
  const aves = (n: number, alto = 3.7, z = -20) => {
    const ala = new T.BufferGeometry(); ala.setAttribute('position', new T.Float32BufferAttribute([0, 0, .16, 0, 0, -.16, 1, .05, -.05], 3)); ala.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3))
    const negro = new T.MeshBasicMaterial({ color: 0x3a2c24, side: T.DoubleSide }); let ta = 0
    const lista = Array.from({ length: n }, (_, i) => { const g = new T.Group(), a = new T.Mesh(ala, negro), b = new T.Mesh(ala, negro); b.scale.x = -1; g.add(a, b); g.scale.setScalar(.38); group.add(g); return { g, a, b, i } })
    cada.push((dt) => { ta += dt; for (const { g, a, b, i } of lista) { const q = ((ta * 1.5 + i * 1.6) % 56) - 28; g.position.set(q, alto + Math.sin(ta * .5 + i) * .35 + (i % 3) * .35, z - (i % 2) * 1.6); const f = Math.sin(ta * 9 + i * 2) * (Math.sin(ta * .7 + i) > -.3 ? .6 : .12); a.rotation.z = f; b.rotation.z = -f } })
  }

  const viento = { value: 0 }; cada.push((dt) => { viento.value += dt })
  /** Mece las copias de una malla. */
  const sopla = <M extends T.Material>(m: M): M => {
    const f = m.onBeforeCompile, k = m.customProgramCacheKey()
    m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.uniforms.uV = viento; s.vertexShader = 'uniform float uV;\n' + s.vertexShader.replace('#include <project_vertex>', 'transformed.x+=sin(uV*1.3+instanceMatrix[3].x*.9+instanceMatrix[3].y*.7)*.20; transformed.y+=sin(uV*1.9+instanceMatrix[3].z+instanceMatrix[3].x)*.10;\n#include <project_vertex>') }
    m.customProgramCacheKey = () => k + 'viento'; return m
  }
  /** Árboles: x, z y tamaño. Los últimos, más lejanos, llevan menos hojas. */
  const arboles = (sitios: Trio[], { hojas: tonos, corteza, copa = [2.2, 1], alto = 5, cerca = sitios.length }: { hojas: string[]; corteza: number; copa?: [number, number]; alto?: number; cerca?: number }) => {
    const tronco = mat(corteza, 'wood'), hojas: Copia[] = []
    sitios.forEach(([tx, tz, s], n) => {
      const rama = (pts: Trio[], r: number) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(q[0] * s, q[1] * s, q[2] * s))), 12, r * s, 8), tronco, tx, F, tz, 1, n < cerca)
      const y = alto - 5; rama([[0, 0, 0], [.3, 1.3, .1], [-.15, 2.5 + y * .5, 0], [.1, 3.7 + y, 0]], .44); rama([[0, 2.2 + y * .5, 0], [-.7, 3.2 + y, .2], [-1.3, 4.6 + y, .1]], .25); if (n < cerca) rama([[0, 2.3 + y * .5, 0], [.9, 3.4 + y, .1], [1.3, 4.7 + y, 0]], .23)
      for (let i = 0; i < (n < cerca ? 46 : 26); i++) { const a = N(i, tx) * 6.28, r = Math.sqrt(N(i, tz)) * copa[0], h = alto + (N(i, tx + 3) - .4) * 2.3 * copa[1] * (1 - r / (copa[0] * 1.55)); hojas.push([[tx + Math.cos(a) * r * s, F + h * s, tz + Math.sin(a) * r * s * .7], [N(i, 5), a, N(i, 6)], [(.42 + N(i, 7) * .3) * s * (copa[0] / 2.2), (.27 + N(i, 8) * .2) * s * (copa[0] / 2.2), (.42 + N(i, 9) * .22) * s], tonos[(N(i, 11) * tonos.length) | 0]]) }
    })
    const hoja = new T.SphereGeometry(1, 8, 6), pos = hoja.attributes.position
    for (let i = 0; i < pos.count; i++) { const [a, b, c] = [pos.getX(i), pos.getY(i), pos.getZ(i)], n = 1 + .22 * Math.sin(a * 5 + b * 4) * Math.sin(c * 5 + a * 3); pos.setXYZ(i, a * n, b * n, c * n) }
    hoja.computeVertexNormals(); many(hoja, sopla(mat(0xffffff)), hojas, sopla(outline(.03)))
  }
  /** Tapia de piedra seca, de `x0` hacia la derecha. */
  const tapia = (x0: number, z: number, filas: number, columnas: number, color = 0xb0a594) => {
    const st: Copia[] = []; for (let r = 0; r < filas; r++) for (let i = 0; i < columnas; i++) st.push([[x0 + i * .8 + r * .36 + N(i, r) * .1, F + .22 + r * .42, z + N(i, r + 9) * .14], [N(i, r + 1) * .2, N(i, r + 2) * .3, N(i, r + 3) * .16], [.43 + N(i, r + 4) * .08, .25, .34]])
    many(new T.IcosahedronGeometry(1, 1), mat(color, 'skin'), st, false)
  }
  /** Un animal que pasta y cambia de sitio de vez en cuando. */
  const pasta = (tipo: Tipo, x: number, z: number, n: number, escala = 1.05) => vecino(tipo, { en: [x, z], paso: .55, escala, mira: n, plan: [{ espera: 5 + N(n, 1) * 7, gesto: 'pasta' }, { ir: [x + 1.8 + N(n, 2), z + .5] }, { espera: 8 + N(n, 3) * 6, gesto: 'pasta' }, { espera: 3, gesto: 'quieto' }, { ir: [x - 1.4, z - .6 * N(n, 4)] }, { espera: 6, gesto: 'pasta' }, { ir: [x, z] }] })
  const prado = (base: string, tonos: string[], hierba: string, flores: string[] = []) => suelo(lienzo(512, 512, (x, R) => {
    x.fillStyle = base; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { x.fillStyle = tonos[(R() * tonos.length) | 0]; x.globalAlpha = .5; x.beginPath(); x.ellipse(R() * 512, R() * 512, 2 + R() * 11, 1 + R() * 4, R() * 3, 0, 7); x.fill() }
    x.globalAlpha = 1; x.strokeStyle = hierba; x.lineWidth = 2; for (let i = 0; i < 150; i++) { const a = R() * 512, b = R() * 512; x.beginPath(); x.moveTo(a, b); x.lineTo(a + R() * 8 - 4, b - 9); x.stroke() }
    if (flores.length) for (let i = 0; i < 70; i++) { x.fillStyle = flores[(R() * flores.length) | 0]; x.beginPath(); x.arc(R() * 512, R() * 512, 2 + R() * 2, 0, 7); x.fill() }
  }), [8, 8], 90, 80)

  const cierra = (luz: Luz): Escenario => ({ group, luz, update: (dt) => { for (const v of vivos) v.update(dt); for (const f of cada) f(dt) } })
  return { group, cada, cielos, N, mat, put, many, lathe, jarra, barro, madera, plano, suelo, vecino, motas, halo, lampara, mueble, cielo, nubes, aves, arboles, tapia, pasta, prado, inkM, cierra }
}
