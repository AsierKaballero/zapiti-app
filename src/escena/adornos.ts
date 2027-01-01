import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { F, lienzo, trazo, type Copia, type Escenario, type Luz, type Taller } from './taller'

type Trio = [number, number, number]

/** Luz del día o de la estación. Los suelos y el cielo no reciben luz: se tiñen aparte. */
export interface Hora { cielo: string; suelo: string; mezcla: Partial<Record<'cielo' | 'suelo' | 'sol' | 'contra' | 'fondo' | 'niebla', [string, number]>>; h: number; k: number; pos?: Trio }
export const HORAS = {
  tarde: { cielo: '#ffb98c', suelo: '#fbd3b6', h: .82, k: .92, pos: [-8, 4.6, 6], mezcla: { cielo: ['#ffb9a0', .6], suelo: ['#7a5560', .45], sol: ['#ffb469', 1], contra: ['#ff9a5a', 1], fondo: ['#f0a070', .7], niebla: ['#eda274', .7] } },
  noche: { cielo: '#4c5a9c', suelo: '#7f83b4', h: .80, k: .74, pos: [-5, 8, 8], mezcla: { cielo: ['#8fa0e6', .8], suelo: ['#4f4668', .7], sol: ['#ffd9a8', 1], contra: ['#ff9a4a', 1], fondo: ['#34406e', .9], niebla: ['#3f4a7c', .9] } },
  invierno: { cielo: '#d3e0ee', suelo: '#d6dfee', h: 1.02, k: .84, mezcla: { cielo: ['#dfeaff', .7], suelo: ['#9fa6b8', .6], sol: ['#fff0dc', .8], contra: ['#cfe0ff', .8], fondo: ['#cbd8e6', .9], niebla: ['#d3deea', .9] } },
  helada: { cielo: '#f6dfd0', suelo: '#e9dccf', h: .96, k: .94, pos: [-8, 5.4, 6], mezcla: { cielo: ['#e6e2f2', .6], suelo: ['#8f7f70', .4], sol: ['#ffdca6', .8], contra: ['#ffd0a0', .8], fondo: ['#e6d6c8', .7], niebla: ['#e8d8c6', .7] } },
  otono: { cielo: '#ffc79a', suelo: '#efc39c', h: .84, k: .88, pos: [-8, 5, 6], mezcla: { cielo: ['#ffc8a8', .5], suelo: ['#7a5040', .5], sol: ['#ffb066', 1], contra: ['#ff8a3a', 1], fondo: ['#d99468', .7], niebla: ['#d69a70', .7] } },
} satisfies Record<string, Hora>

const mezcla = (a: string, b: string, k: number) => `#${new T.Color(a).lerp(new T.Color(b), k).getHexString()}`
/** Pone un escenario a otra hora. Lo que da luz propia lleva `userData.luce` y no se tiñe. */
export function aOtraHora(e: Escenario, t: Taller, hora: Hora): Escenario {
  for (const m of t.cielos) m.color.set(hora.cielo)
  const hechos = new Set<T.Material>(t.cielos)
  e.group.traverse((o) => {
    const m = (o as T.Mesh).material
    for (const q of Array.isArray(m) ? m : [m]) if (q instanceof T.MeshBasicMaterial && q.map && !hechos.has(q) && !q.userData.luce) { q.color.multiply(new T.Color(hora.suelo)); hechos.add(q) }
  })
  const l: Luz = { ...e.luz, h: e.luz.h * hora.h, k: e.luz.k * hora.k, pos: hora.pos ?? e.luz.pos }
  for (const [c, [a, k]] of Object.entries(hora.mezcla) as [keyof Hora['mezcla'] & keyof Luz, [string, number]][]) l[c] = mezcla(l[c], a, k)
  return { ...e, luz: l }
}

/** Cosas de fiesta, de trabajo y de cada estación, para vestir cualquier escenario. */
export type Adornos = ReturnType<typeof adornos>
export function adornos(t: Taller) {
  const { group, cada, alGanar, N, mat, put, many, lathe, halo, mueble, plano } = t
  const cuerda = mat(0x3a2a1e)
  const COLORES = ['#d9483a', '#efc03a', '#4f9a5a', '#4a86b8', '#e07fa0']
  /** Un hilo colgado entre puntos. Devuelve sitios repartidos por él. */
  const hilo = (puntos: Trio[], cae: number, cuantos: number): Trio[] => {
    const todo: T.Vector3[] = [], sitios: Trio[] = []
    for (let i = 0; i < puntos.length - 1; i++) {
      const a = new T.Vector3(...puntos[i]), b = new T.Vector3(...puntos[i + 1]), en = (k: number) => a.clone().lerp(b, k).add(new T.Vector3(0, -Math.sin(k * Math.PI) * cae, 0))
      for (let k = 0; k <= 10; k++) todo.push(en(k / 10))
      for (let k = 1; k <= cuantos; k++) sitios.push(en(k / (cuantos + 1)).toArray() as Trio)
    }
    put(new T.TubeGeometry(new T.CatmullRomCurve3(todo), todo.length * 2, .025, 4), cuerda, 0, 0, 0, 1, false)
    return sitios
  }
  /** Farolillos de papel. De noche se encienden. */
  const farolillos = (puntos: Trio[], cae = 1, cuantos = 8, luce = false) => {
    const s = hilo(puntos, cae, cuantos), g = lathe([[.01, -.30], [.10, -.28], [.24, -.12], [.27, 0], [.24, .12], [.10, .28], [.01, .30]], 12)
    many(g, luce ? new T.MeshBasicMaterial() : mat(0xffffff), s.map(([x, y, z], i): Copia => [[x, y - .30, z], [0, 0, 0], [1, 1, 1], COLORES[i % 5]]))
    if (luce) s.forEach(([x, y, z], i) => { if (i % 3 === 1) { const h = halo(x, y - .3, z + .2, 2.4); h.material.opacity = .55; group.add(h) } })
  }
  /** Bombillas de verbena. */
  const bombillas = (puntos: Trio[], cae = .8, cuantos = 10) => {
    const s = hilo(puntos, cae, cuantos); many(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({ color: 0xffe9ae, fog: false }), s.map(([x, y, z]): Copia => [[x, y - .14, z]]), false)
    s.forEach(([x, y, z], i) => { if (i % 3 === 1) { const h = halo(x, y - .1, z + .15, 1.9); h.material.opacity = .5; group.add(h) } })
  }
  /** Banderines de papel, que mueve el aire. */
  const banderines = (puntos: Trio[], cae = .7, cuantos = 14, colores = COLORES) => {
    const s = hilo(puntos, cae, cuantos), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.24, 0, 0, .24, 0, 0, 0, -.56, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3))
    const m = mat(0xffffff); m.side = T.DoubleSide; const [im] = many(g, m, s.map(([x, y, z], i): Copia => [[x, y, z], [0, 0, 0], [1, 1, 1], colores[i % colores.length]]), false), o = new T.Object3D(); let r = 0
    cada.push((dt) => { r += dt; s.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set(Math.sin(r * 2 + i * .8) * .28, Math.sin(r + i) * .2, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix) }); im.instanceMatrix.needsUpdate = true })
  }

  const LLAMA = new T.MeshBasicMaterial({ fog: false })
  const llama = lathe([[.01, 0], [.34, .10], [.44, .38], [.30, .85], [.13, 1.3], [.01, 1.7]], 10)
  /** Hoguera: leña, llamas que bailan, chispas y resplandor. */
  const hoguera = (x: number, y: number, z: number, s = 1, lena = true) => {
    if (lena) {
      many(new T.CylinderGeometry(.13, .15, 1.9, 8), mat(0x6b4630, 'wood'), Array.from({ length: 7 }, (_, i): Copia => { const a = i * .9; return [[x + Math.sin(a) * .34 * s, y + .34 * s, z + Math.cos(a) * .34 * s], [Math.cos(a) * -.72, 0, Math.sin(a) * .72], [s, s, s]] }))
      many(new T.IcosahedronGeometry(1, 1), mat(0x9c9284, 'skin'), Array.from({ length: 11 }, (_, i): Copia => { const a = (i / 11) * 6.283; return [[x + Math.sin(a) * 1.15 * s, y + .12 * s, z + Math.cos(a) * 1.15 * s], [a, a, 0], [.27 * s, .2 * s, .24 * s]] }))
    }
    const ls = new T.InstancedMesh(llama, LLAMA, 6), o = new T.Object3D(); ls.frustumCulled = false; group.add(ls); for (let i = 0; i < 6; i++) ls.setColorAt(i, new T.Color(i < 4 ? '#ff8a2c' : '#ffd35a'))
    const h = halo(x, y + 1.0 * s, z + .3 * s, 7 * s); h.material.color.set('#ffb060'); group.add(h)
    const n = 16, a = new Float32Array(n * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const ch = new T.Points(g, new T.PointsMaterial({ color: 0xffb648, size: .11 * Math.sqrt(s), transparent: true, opacity: .9, depthWrite: false, fog: false })); ch.frustumCulled = false; group.add(ch)
    let r = N(x, z) * 9
    cada.push((dt) => {
      r += dt
      // Cuatro lenguas naranjas y, delante, dos amarillas más pequeñas.
      for (let i = 0; i < 6; i++) { const k = i < 4 ? 1 : .62, a = i * 1.57; o.position.set(x + (i < 4 ? Math.sin(a) * .26 : (i - 4.5) * .3) * s, y + .2 * s, z + (i < 4 ? Math.cos(a) * .26 : .38) * s); o.scale.set(s * k * (.9 + Math.sin(r * 7 + i * 2) * .12), s * k * (1 + Math.sin(r * 9 + i * 1.7) * .22 + Math.sin(r * 5.3 + i) * .14), s * k); o.rotation.z = Math.sin(r * 4 + i) * .14; o.updateMatrix(); ls.setMatrixAt(i, o.matrix) } ls.instanceMatrix.needsUpdate = true
      h.material.opacity = .62 + Math.sin(r * 9) * .05 + Math.sin(r * 3.7) * .07
      for (let i = 0; i < n; i++) { const q = (r * .55 + N(i, 3)) % 1; a[i * 3] = x + (N(i, 1) - .5) * s + Math.sin(r * 2 + i) * .4 * q * s; a[i * 3 + 1] = y + (.8 + q * 3.6) * s; a[i * 3 + 2] = z + (N(i, 2) - .5) * .8 * s } g.attributes.position.needsUpdate = true
    })
  }
  /** Humo que sube despacio. */
  const humo = (x: number, y: number, z: number, s = 1, color = 0xe9e2da) => {
    const map = lienzo(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) })
    const ps = [0, 1, 2, 3].map((i) => { const p = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, depthWrite: false })); group.add(p); return { p, i } }); let r = 0
    cada.push((dt) => { r += dt; for (const { p, i } of ps) { const q = (r * .13 + i / 4) % 1; p.position.set(x + Math.sin(r * .4 + i) * .3 * s + q * .9 * s, y + q * 4 * s, z); p.scale.setScalar((.8 + q * 2.2) * s); p.material.opacity = Math.sin(q * Math.PI) * .55 } })
  }

  /** Lo que cae del cielo: nieve, pétalos, hojas o confeti. `caja`: ancho, alto, fondo, base y centro en profundidad. */
  const cae = (n: number, que: 'nieve' | 'petalos' | 'hojas' | 'confeti', caja: [number, number, number, number, number] = [28, 11, 14, F, -8]) => {
    const [w, h, d, base, z] = caja, vel = { nieve: .75, petalos: .5, hojas: .55, confeti: .8 }[que], tonos = { nieve: ['#ffffff'], petalos: ['#fffdf4', '#fff3cf', '#f9efe0'], hojas: ['#c99a3a', '#b8703a', '#a8a043', '#a5502c'], confeti: COLORES }[que]
    const g = que === 'nieve' ? new T.IcosahedronGeometry(.055, 0) : que === 'confeti' ? new T.PlaneGeometry(.14, .09) : new T.CircleGeometry(que === 'hojas' ? .11 : .065, 5)
    const im = new T.InstancedMesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }), n), o = new T.Object3D(), c = new T.Color(); im.frustumCulled = false; for (let i = 0; i < n; i++) im.setColorAt(i, c.set(tonos[i % tonos.length])); group.add(im); let r = 20
    // El confeti se echa también al ganar la mano.
    let prisa = 0; if (que === 'confeti') alGanar.push(() => { prisa = 1 })
    cada.push((dt) => { prisa = Math.max(0, prisa - dt * .3); r += dt * (1 + prisa * 1.5); for (let i = 0; i < n; i++) { const v = vel * (.7 + N(i, 4) * .6), y = base + h - ((r * v + N(i, 1) * h) % h); o.position.set((N(i, 2) - .5) * w + Math.sin(r * .8 + i) * .45, y, z + (N(i, 3) - .5) * d + Math.cos(r * .6 + i) * .3); if (que !== 'nieve') o.rotation.set(r * 1.6 + i, r + i * 2, 0); o.scale.setScalar(.7 + N(i, 5) * .7); o.updateMatrix(); im.setMatrixAt(i, o.matrix) } im.instanceMatrix.needsUpdate = true })
  }
  /** Nieve posada sobre una superficie, en montoncitos. */
  const nevada = (sitios: [Trio, Trio][]) => many(new T.SphereGeometry(1, 12, 7, 0, 6.283, 0, 1.57), mat(0xe3ebf7), sitios.map(([p, e]): Copia => [p, [0, 0, 0], e]), false)

  /** Cohetes de fiesta, a lo lejos. Salen también al ganar la mano. */
  const fuegos = (z = -30, alto = 10) => {
    const cohetes = [0, 1, 2].map((k) => {
      const n = 46, a = new Float32Array(n * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const m = new T.PointsMaterial({ size: .42, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }), p = new T.Points(g, m); p.frustumCulled = false; group.add(p)
      return { a, g, m, n, t: -1 - k * 2.6, x: 0, y: 0, c: k, k }
    })
    alGanar.push(() => cohetes.forEach((q) => { q.t = -.1 - q.k * .35 }))
    cada.push((dt) => { for (const q of cohetes) {
      q.t += dt; if (q.t > 2.4) { q.t = -1.6 - Math.random() * 5; q.c++ }
      if (q.t < 0) { q.m.opacity = 0; q.x = (Math.random() - .5) * 26; q.y = alto + Math.random() * 3.5; continue }
      q.m.color.set(['#ffd35a', '#ff7a6a', '#8fd0ff', '#b6f08a', '#ffb0e0'][q.c % 5]); q.m.opacity = Math.max(0, 1 - q.t / 2.4); const r = 3.6 * (1 - Math.exp(-q.t * 2.6))
      for (let i = 0; i < q.n; i++) { const u = N(i, q.k) * 2 - 1, f = N(i, q.k + 7) * 6.283, s = Math.sqrt(1 - u * u); q.a[i * 3] = q.x + Math.cos(f) * s * r; q.a[i * 3 + 1] = q.y + u * r - q.t * q.t * .55; q.a[i * 3 + 2] = z + Math.sin(f) * s * r * .4 }
      q.g.attributes.position.needsUpdate = true
    } })
  }
  /** Estrellas y luna en el cielo de la noche. */
  const estrellas = (luna: [number, number] = [-7, 9.4]) => {
    const n = 110, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = (N(i, 1) - .5) * 1.9; a.set([Math.sin(x) * 42, 4.5 + N(i, 2) * 13, 6 - Math.cos(x) * 42], i * 3) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); group.add(new T.Points(g, new T.PointsMaterial({ color: 0xfff6dc, size: .16, fog: false, transparent: true, opacity: .9 })))
    const l = new T.Mesh(new T.CircleGeometry(1.15, 32), new T.MeshBasicMaterial({ color: 0xfff4d2, fog: false })); l.position.set(luna[0], luna[1], -34); group.add(l); const h = halo(luna[0], luna[1], -33.8, 8); h.material.opacity = .45; h.material.fog = false; group.add(h)
  }

  /** Cestos llenos: aceitunas, uvas, castañas, flores… `s`, tamaño. */
  const cestos = (sitios: [number, number, number][], frutos: string[], r = .12, y = F) => {
    many(lathe([[.01, 0], [.46, 0], [.66, .62], [.70, .68], [.62, .66], [.01, .52]], 20), mat(0xb98a4e, 'straw'), sitios.map(([x, z, s], i): Copia => [[x, y, z], [0, i, 0], [s, s, s]]))
    many(new T.SphereGeometry(r, 8, 6), mat(0xffffff), sitios.flatMap(([x, z, s], k) => Array.from({ length: 26 }, (_, i): Copia => { const a = i * 2.4, q = Math.sqrt(i / 26) * .56; return [[x + Math.cos(a) * q * s, y + (.60 + .20 * (1 - q * 1.6)) * s, z + Math.sin(a) * q * s], [0, 0, 0], [s, s, s], frutos[(N(i, k) * frutos.length) | 0]] })), false)
  }
  /** Cajas de madera apiladas. */
  const cajas = (sitios: Trio[], color = 0xb58a55) => many(mergeGeometries([new T.BoxGeometry(1.3, .10, .9).translate(0, .05, 0), ...[-1, 1].flatMap((s) => [.16, .40].flatMap((y) => [new T.BoxGeometry(1.3, .17, .05).translate(0, y, s * .43), new T.BoxGeometry(.05, .17, .9).translate(s * .63, y, 0)]))])!, mat(color, 'wood'), sitios.map((p, i): Copia => [p, [0, (N(i, 8) - .5) * .3, 0]]))
  /** Sacos llenos. */
  const sacos = (sitios: Trio[], color = 0xcbb287) => many(lathe([[.01, 0], [.42, .02], [.52, .25], [.48, .75], [.30, 1.02], [.18, 1.08], [.26, 1.24], [.01, 1.20]], 16), mat(color, 'cloth'), sitios.map((p, i): Copia => [p, [0, i, (N(i, 2) - .5) * .12], [1, 1, .9]]))
  /** Puesto de feria con toldo de rayas. */
  const puesto = (x: number, z: number, ry: number, [c1, c2]: [string, string], genero: string[], r = .16) => {
    const g = new T.Group(); g.position.set(x, F, z); g.rotation.y = ry; group.add(g)
    const palo = mat(0x8a5a34, 'wood'), pon = (geo: T.BufferGeometry, m: T.Material, a: number, b: number, c: number, linea = true) => { const o = new T.Mesh(geo, m); o.position.set(a, b, c); if (linea) o.add(new T.Mesh(geo, t.inkM)); g.add(o); return o }
    pon(new T.BoxGeometry(3.4, .16, 1.3), palo, 0, 1.75, 0); pon(new T.BoxGeometry(3.3, 1.6, .08), mat(c1), 0, .88, .58)
    const patas = mergeGeometries([-1.6, 1.6].flatMap((a) => [-.7, .8].map((c) => new T.CylinderGeometry(.06, .06, 4.1, 6).translate(a, 2.05, c)))); pon(patas, palo, 0, 0, 0)
    const rayas = [0, 1, 2, 3, 4, 5, 6, 7], tira = (par: number) => mergeGeometries(rayas.filter((i) => i % 2 === par).flatMap((i) => [new T.BoxGeometry(.47, .07, 2.3).rotateX(.28).translate(-1.645 + i * .47, 4.25, .15), new T.CylinderGeometry(.235, .235, .06, 10, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(-1.645 + i * .47, 3.94, 1.26)]))
    pon(tira(0), mat(c1, 'cloth'), 0, 0, 0); pon(tira(1), mat(c2, 'cloth'), 0, 0, 0)
    const n = 42, im = new T.InstancedMesh(new T.SphereGeometry(r, 8, 6), mat(0xffffff), n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { const b = (i / 14) | 0, k = i % 14; o.position.set(-1.05 + b * 1.05 + ((k % 5) - 2) * .17, 1.92 + ((k / 10) | 0) * .12, -.25 + ((k / 5) | 0) * .22); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(genero[b % genero.length])) } im.frustumCulled = false; g.add(im)
    return g
  }
  /** Tarima para los músicos, con su faldón. */
  const tarima = (x: number, z: number, w: number, d: number, alto = .7, faldon = '#b5452f') => { mueble(new T.BoxGeometry(w, .18, d), mat(0xa8713f, 'wood'), [x, F + alto, z]); mueble(new T.BoxGeometry(w - .1, alto - .08, .08), mat(faldon, 'cloth'), [x, F + alto / 2 - .04, z + d / 2 - .06]) }
  /** Mesa larga con mantel y cosas encima. */
  const mesaLarga = (x: number, z: number, w: number, mantel: string, cosas: string[] = [], d = 1.3, alto = 1.9) => {
    mueble(new T.BoxGeometry(w, .14, d), mat(0xa8713f, 'wood'), [x, F + alto, z]); mueble(new T.BoxGeometry(w + .08, .9, d + .08), mat(mantel, 'cloth'), [x, F + alto - .36, z]); for (const s of [-1, 1]) mueble(new T.BoxGeometry(.18, alto, d * .8), mat(0x7a4a2a, 'wood'), [x + s * (w / 2 - .25), F + alto / 2, z])
    if (cosas.length) many(lathe([[.01, 0], [.20, 0], [.24, .30], [.01, .36]], 12), mat(0xffffff), Array.from({ length: Math.round(w * 1.3) }, (_, i): Copia => [[x - w / 2 + .5 + i * .74, F + alto + .07, z + (N(i, 2) - .5) * d * .5], [0, 0, 0], [.9 + N(i, 3) * .5, .7 + N(i, 4) * 1.1, .9 + N(i, 3) * .5], cosas[i % cosas.length]]))
  }
  /** Pancarta pintada a mano. */
  const pancarta = (texto: string, x: number, y: number, z: number, w: number, h: number, { fondo = '#fbf6e6', tinta = '#b5301f', ry = 0, orla = '#4f8a5a' } = {}) => {
    const m = plano(lienzo(1024, Math.round((1024 * h) / w), (c) => { const H = c.canvas.height; c.fillStyle = fondo; c.fillRect(0, 0, 1024, H); c.strokeStyle = orla; c.lineWidth = 14; c.strokeRect(14, 14, 996, H - 28); c.fillStyle = tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; let q = H * .62; do { c.font = `900 ${q}px "Trebuchet MS", "Segoe UI", sans-serif`; q -= 4 } while (c.measureText(texto).width > 940); c.fillText(texto, 512, H * .53); trazoFino(c) }), w, h, x, y, z, ry); m.material.side = T.DoubleSide; return m
  }
  const trazoFino = (c: CanvasRenderingContext2D) => { c.strokeStyle = 'rgba(60,34,12,.25)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo((i * 1024) / 6, 0); c.lineTo((i * 1024) / 6 + 6, c.canvas.height); c.stroke() } }
  /** Flores por encima de algo: un arco, una barandilla… */
  const flores = (sitios: Trio[], tonos = ['#fbf3ee', '#f2b9c6', '#fbf3df', '#e8697c'], s = .17) => { many(new T.IcosahedronGeometry(s, 1), mat(0xffffff), sitios.map((p, i): Copia => [[p[0] + (N(i, 1) - .5) * .2, p[1] + (N(i, 2) - .5) * .2, p[2] + (N(i, 3) - .5) * .2], [i, i, 0], [1, .8, 1], tonos[i % tonos.length]]), false); many(new T.IcosahedronGeometry(s * 1.1, 0), mat(0x6f9a5a), sitios.filter((_, i) => i % 2).map((p, i): Copia => [[p[0] + (N(i, 5) - .5) * .3, p[1] - .12, p[2] - .05], [i, 0, i], [1.1, .6, 1]]), false) }

  /** Fachadas de la plaza, con balcones de madera y geranios. `x`, ancho, alto y color. */
  const casas = (z: number, lista: [number, number, number, string][], { ry = 0, cx = 0, luces = false } = {}) => {
    const g = new T.Group(); g.position.set(cx, F, z); g.rotation.y = ry; group.add(g); const teja = mat(0xb8623a, 'skin'), madera = mat(0x7a4a2a, 'wood'), tejas: T.BufferGeometry[] = [], vigas: T.BufferGeometry[] = []
    lista.forEach(([x, w, h, color], n) => {
      const map = lienzo(Math.round(w * 64), Math.round(h * 64), (c, R) => {
        const W = c.canvas.width, H = c.canvas.height, gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, color); gr.addColorStop(1, mezcla(color, '#a07a50', .22)); c.fillStyle = gr; c.fillRect(0, 0, W, H)
        for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(120,85,45,${R() * .06})`; c.beginPath(); c.ellipse(R() * W, R() * H, 8 + R() * 40, 5 + R() * 18, R() * 3, 0, 7); c.fill() }
        c.fillStyle = '#b09a7c'; c.fillRect(0, H - 46, W, 46); for (let i = 0; i < W; i += 50) { c.strokeStyle = '#7a6248'; c.lineWidth = 2; c.strokeRect(i, H - 46, 50, 23); c.strokeRect(i - 25, H - 23, 50, 23) }
        const hueco = (a: number, b: number, q: number, r: number, luz: boolean) => { c.fillStyle = '#8a5a34'; c.fillRect(a - 7, b - 7, q + 14, r + 14); trazo(c, 3); c.strokeRect(a - 7, b - 7, q + 14, r + 14); c.fillStyle = luz ? '#ffdf8f' : '#58757f'; c.fillRect(a, b, q, r); c.strokeRect(a, b, q, r); c.beginPath(); c.moveTo(a + q / 2, b); c.lineTo(a + q / 2, b + r); c.moveTo(a, b + r / 2); c.lineTo(a + q, b + r / 2); c.stroke() }
        // De noche la fachada se oscurece aquí, y las ventanas encendidas no.
        if (luces) { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#8287b6'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over' }
        const plantas = h > 6.4 ? 2 : 1, cols = Math.max(2, Math.round(w / 2.1)); for (let p = 0; p < plantas; p++) for (let i = 0; i < cols; i++) hueco((i + .5) * W / cols - 24, 46 + p * 150, 48, 78, luces && N(i + n * 7, p) > .35)
        const px = W * (.3 + N(n, 3) * .4); c.fillStyle = '#6b3f22'; c.strokeStyle = '#2a1710'; c.lineWidth = 4; c.beginPath(); c.roundRect(px - 42, H - 168, 84, 168, [40, 40, 0, 0]); c.fill(); c.stroke(); c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(px - 42 + i * 17, H - 150); c.lineTo(px - 42 + i * 17, H); c.stroke() }
      })
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map })); m.material.userData.luce = luces; m.position.set(x, h / 2, 0); g.add(m)
      tejas.push(new T.BoxGeometry(w + .3, .24, 1.9).rotateX(.42).translate(x, h + .24, -.18)); const y = h > 6.4 ? h - 3.35 : h - 2.2
      vigas.push(new T.BoxGeometry(w * .82, .16, 1.0).translate(x, y, .5), new T.BoxGeometry(w * .82, .12, .12).translate(x, y + .95, .95)); for (let i = 0; i <= w * 2.2; i++) vigas.push(new T.BoxGeometry(.07, .9, .07).translate(x - w * .40 + (i * w * .8) / Math.floor(w * 2.2), y + .46, .95))
      flores(Array.from({ length: Math.round(w * 3) }, (_, i): Trio => { const a = x - w * .38 + (i * w * .76) / (w * 3), q = new T.Vector3(a, y + .98, 1.02).applyAxisAngle(new T.Vector3(0, 1, 0), ry); return [cx + q.x, F + q.y, z + q.z] }), ['#d9483a', '#e8697c', '#d9483a', '#fbf3ee'], .13)
    })
    for (const [gs, m] of [[tejas, teja], [vigas, madera]] as const) { const q = mergeGeometries(gs), o = new T.Mesh(q, m); o.add(new T.Mesh(q, t.inkM)); g.add(o) }
    return g
  }
  const empedrado = (tonos = ['#c2ab8a', '#b39c7c', '#cdb797', '#a8906f'], junta = '#8d775a') => t.suelo(lienzo(256, 256, (x, R) => { x.fillStyle = junta; x.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = tonos[(R() * 4) | 0]; x.beginPath(); x.roundRect(i * 32 + 2 + (j % 2) * 16, j * 32 + 2, 28, 28, 9); x.fill(); if (j % 2 && i === 7) { x.beginPath(); x.roundRect(-14, j * 32 + 2, 28, 28, 9); x.fill() } } for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${R() > .5 ? '255,244,214' : '70,45,20'},.10)`; x.beginPath(); x.arc(R() * 256, R() * 256, 3 + R() * 9, 0, 7); x.fill() } }), [13, 12], 60, 50)

  return { farolillos, bombillas, banderines, hoguera, humo, cae, nevada, fuegos, estrellas, cestos, cajas, sacos, puesto, tarima, mesaLarga, pancarta, flores, casas, empedrado }
}
