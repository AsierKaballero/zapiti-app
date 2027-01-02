import * as T from 'three'
import { findGood, STALL_IDS, type GoodId, type StallId } from '../content/market'
import { isGarment, type Outfit } from '../content/wardrobe'
import type { Traits } from '../profile/traits'
import { pirritaUrl } from '../ui/labrado/chinos'
import { Jugador } from './jugador'
import { mercado, SITIOS, type Mercado, type PuestoVivo } from './lugares/mercado'
import { materiales } from './materiales'
import { estampa, type Pieza } from './piezas'
import type { Reaccion } from './reacciones'
import { F, lienzo } from './taller'
import { cargaVecinos, type Tipo } from './vecino'

/** Quien pasea: su personaje y su retrato, para probarse la ropa y los marcos. */
export interface Paseante { id: string; /** Lo que lleva puesto. */ ropa: Outfit; rasgos: Traits | null; retrato: () => string }
/** Lo que se toca con el dedo en la plaza. */
export type Tocado = { puesto: StallId } | { vecino: number; tipo: Tipo }
/** Lo que se tiene en la mano: la pieza y el camino entre el mostrador y los ojos. */
interface Cogida { id: GoodId; pieza: Pieza; casa: T.Object3D | null; /** Solo la ropa puesta. */ talle?: Talle; k: number; vuelve: boolean; suelta: () => void }

const suave = (k: number) => k * k * (3 - 2 * k)
const acerca = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))
/** A qué distancia de los ojos se sostiene lo que se coge. */
const MANO = 5
/** Un arrastre más corto y más rápido que esto pasa al artículo de al lado en vez de girar el que se tiene. Milisegundos y píxeles. */
const GESTO = { dura: 300, mide: 45 }
/** El retrato del jugador sobre el fondo crema de los marcos. */
async function foto(src: string): Promise<T.Texture> {
  const { image } = await estampa(src) as T.Texture<HTMLImageElement>
  return lienzo(image.width, image.height, (x) => { x.fillStyle = '#e9dcc2'; x.fillRect(0, 0, image.width, image.height); x.drawImage(image, 0, 0) })
}
/** El paseo va de medio puesto antes del primero a medio después del último. */
const ORILLA = .45
/** Lo que se ve al probarse ropa: la mitad y la altura del trozo de cuerpo que importa. */
interface Talle { centro: number; alto: number; ancho: number }
const MEDIO: Talle = { centro: -.72, alto: 5.0, ancho: 3.6 }, BUSTO: Talle = { centro: -.10, alto: 4.0, ancho: 3.3 }, ENTERO: Talle = { centro: -2.65, alto: 9.6, ancho: 4 }
const TALLES: Partial<Record<string, Talle>> = { hat: BUSTO, jewel: BUSTO, trousers: ENTERO }

/**
 * La plaza del mercado, para pasear por ella. La cámara va por la calle de los puestos: `s` es por dónde se va, de puesto en puesto, y
 * `cerca`, cuánto se ha acercado al mostrador. Los rótulos y botones son HTML (`[data-ancla]`), y aquí solo se colocan en su sitio.
 */
export class Paseo {
  private renderer: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(40, 1, .5, 120)
  private plaza!: Mercado
  private mats = materiales()
  private key = new T.DirectionalLight()
  /** Cambia cuando se pone o se quita algo: lo siguiente se prueba con ello. */
  quien!: Paseante
  private s = .5
  private va = 0
  private cerca = 0
  private puesto: StallId | null = null
  private paso = 0
  private sube = 0
  private lado = 0
  private mano: Cogida | null = null
  private vuelven: Cogida[] = []
  private pedida: GoodId | null = null
  private giro = { x: 0, y: 0 }
  private velo: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>
  private monedas: { malla: T.InstancedMesh; t: number; de: T.Vector3; a: T.Vector3 } | null = null
  private lucha: { x: number; y: number; t: number; movido: boolean; id: number; de: readonly [x: number, y: number, t: number] } | null = null
  private cajas = {} as Record<StallId, T.Box3>
  private tam = { w: 1, h: 1 }
  private dpr = 2
  private raf = 0
  private cuadro = 0
  private q = { n: 0, t: 0 }
  private charla = 3
  private quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
  private vivo = true
  private quita: (() => void)[] = []
  private root: HTMLElement
  private canvas: HTMLCanvasElement
  /** Se ha tocado a alguien o un puesto. */
  alTocar: (que: Tocado) => void = () => {}
  /** Un vecino que se ve se anima a decir algo. */
  alCharlar: (vecino: number, tipo: Tipo) => void = () => {}
  /** Con algo en la mano, un gesto rápido hacia un lado pide lo siguiente o lo anterior. */
  alPasar: (lado: 1 | -1) => void = () => {}
  /** Para comprobar el rendimiento. */
  stats = { calls: 0, triangles: 0, ms: 0 }

  constructor(root: HTMLElement, canvas: HTMLCanvasElement) {
    this.root = root; this.canvas = canvas
    const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = T.NoToneMapping
    // Oscurece la plaza detrás de lo que se coge.
    this.velo = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ color: 0x1a0f08, transparent: true, opacity: 0, depthWrite: false, fog: false })); this.velo.renderOrder = 900; this.velo.position.z = -MANO - 2.2; this.velo.visible = false
    this.camera.add(this.velo); this.scene.add(this.camera)
  }

  async carga(quien: Paseante, ahora: Date) {
    this.quien = quien; await cargaVecinos()
    const plaza = this.plaza = await mercado(this.mats, { fiesta: ahora.getDay() === 0, tarde: ahora.getHours() >= 18 || ahora.getHours() < 7 }), L = plaza.luz
    if (!this.vivo) return
    this.scene.add(plaza.group)
    const env = new T.Scene(), pm = new T.PMREMGenerator(this.renderer), luz = new T.Mesh(new T.BoxGeometry(5, .1, 4), new T.MeshBasicMaterial({ color: new T.Color('#fff1d8').multiplyScalar(7) }))
    env.background = new T.Color('#8a7a68'); luz.position.set(-3, 8, 3); env.add(luz); this.scene.environment = pm.fromScene(env, .04).texture; this.scene.environmentIntensity = L.env; pm.dispose(); this.scene.fog = new T.Fog(L.niebla, 38, 84)
    const key = this.key, rim = new T.DirectionalLight(L.contra, .3); rim.position.set(2, 6, -8); key.color.set(L.sol); key.intensity = L.k * .74; key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -.0008; key.shadow.normalBias = .035
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 })
    const suelo = new T.Mesh(new T.PlaneGeometry(44, 30), new T.ShadowMaterial({ color: 0x2a120a, opacity: .3 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, F + .03, -6); suelo.receiveShadow = true
    this.scene.add(new T.HemisphereLight(L.cielo, L.suelo, L.h * 2.15), rim, key, key.target, suelo); this.renderer.setClearColor(L.fondo)
    plaza.group.updateMatrixWorld(true)
    for (const id of STALL_IDS) { const g = plaza.puestos[id].g, c = this.cajas[id] = new T.Box3(new T.Vector3(-2.4, 0, -1.3), new T.Vector3(2.4, 5.4, 1.5)); c.applyMatrix4(g.matrixWorld) }
    this.escucha(); this.mide(); this.despeja(); if (this.puesto) { this.s = STALL_IDS.indexOf(this.puesto); this.cerca = 1 }
    plaza.update(.05); this.camara(0); await this.renderer.compileAsync(this.scene, this.camera)
  }

  /** Se acerca a un puesto, o vuelve a la calle. */
  ve(id: StallId | null) {
    if (id === this.puesto) return
    this.puesto = id; this.va = 0
    if (id && this.plaza) { const j = this.plaza.puestos[id].tendero; j.reacciona('saludo', 2); j.habla(1.6) }
    if (!this.plaza) return
    this.despeja()
  }
  /** Quien pasea deja libre la vista del puesto en el que se está. */
  private despeja() {
    const id = this.puesto, [x, , ry] = id ? SITIOS[id] : [0, 0, 0]
    for (const v of this.plaza.gente) v.evita = id ? { x: x + Math.sin(ry) * 4, r: 3.1 } : null
  }
  /** El tendero del puesto en el que se está reacciona. */
  tendero(que: Reaccion, habla = 1.2) { const j = this.puesto && this.plaza?.puestos[this.puesto].tendero; if (j) { j.reacciona(que); j.habla(habla); if (que !== 'hombros') j.asiente() } }

  /** Deja en su sitio lo que se tenga en la mano. */
  private deja() { if (this.mano) { this.mano.vuelve = true; this.vuelven.push(this.mano); this.mano = null } }
  /** Coge un artículo del mostrador para verlo de cerca; con `null`, lo deja en su sitio. */
  async coge(id: GoodId | null) {
    if (this.pedida === id) return
    this.pedida = id
    const sitio = findGood(id), ropa = !!sitio && (sitio.good.slot === 'outfit' || isGarment(sitio.good.slot))
    this.ligera = !!this.mano && !!id
    // De una ropa a otra no se va del probador: se cambia cuando la nueva está lista.
    if (!ropa || this.mano?.casa) this.deja()
    if (!id || !sitio || !this.plaza) return
    this.giro = { x: 0, y: 0 }
    const { piezas } = this.plaza.puestos[sitio.stall]
    if (ropa) return this.viste(id, sitio.good.slot === 'outfit' ? { outfit: sitio.good.id } : { ...this.quien.ropa, [sitio.good.slot]: sitio.good.id }, TALLES[sitio.good.slot] ?? MEDIO)
    const antes = this.vuelven.findIndex((c) => c.id === id)
    if (antes >= 0) { const [c] = this.vuelven.splice(antes, 1); c.vuelve = false; this.mano = c; return }
    const pieza = piezas.get(id)!, obj = pieza.obj, padre = obj.parent!, casa = new T.Object3D()
    casa.position.copy(obj.position); casa.quaternion.copy(obj.quaternion); casa.scale.copy(obj.scale); padre.add(casa); this.scene.attach(obj)
    this.mano = { id, pieza, casa, k: 0, vuelve: false, suelta: () => { padre.attach(obj); obj.position.copy(casa.position); obj.quaternion.copy(casa.quaternion); obj.scale.copy(casa.scale); casa.removeFromParent() } }
    void pieza.afina?.()
    if (pieza.retrato) { const m = pieza.retrato.material, map = await foto(this.quien.retrato()).catch(() => null); if (map) { m.map = map; m.color.set('#ffffff'); m.needsUpdate = true } }
  }
  /** Se lo prueba el propio personaje, con lo demás que lleve. */
  private async viste(id: GoodId, ropa: Outfit, talle: Talle) {
    const j = await Jugador.crea(this.quien.id, this.mats, { ropa, rasgos: this.quien.rasgos, entero: talle === ENTERO })
    if (this.pedida !== id || !this.vivo) { j.suelta(); return }
    const antes = this.mano; antes?.suelta()
    j.posa(); j.parpadea(); j.dePie(); this.scene.add(j.root); this.probador = j
    this.mano = { id, pieza: { obj: j.root, alto: talle.alto, ancho: talle.ancho }, casa: null, talle, k: antes ? 1 : 0, vuelve: false, suelta: () => { j.root.removeFromParent(); j.suelta(); if (this.probador === j) this.probador = null } }
    j.reacciona('saludo', 1.4)
  }
  private probador: Jugador | null = null
  /** Se pasa de un artículo a otro: las manos van más deprisa. */
  private ligera = false

  /** Paga: las pirritas vuelan al mostrador y la gente lo celebra. */
  async paga(cuantas: number) {
    if (!this.puesto) return
    const p = this.plaza.puestos[this.puesto]; this.tendero('aplauso'); this.plaza.celebra(.5); this.probador?.reacciona('puno')
    if (this.quieto) return
    const n = Math.max(5, Math.min(14, Math.round(cuantas / 30))), malla = new T.InstancedMesh(new T.PlaneGeometry(.42, .42), new T.MeshBasicMaterial({ map: await estampa(pirritaUrl()), transparent: true, alphaTest: .4, side: T.DoubleSide, fog: false, depthTest: false }), n)
    malla.frustumCulled = false; malla.renderOrder = 950; this.monedas?.malla.removeFromParent(); this.scene.add(malla)
    this.monedas = { malla, t: 0, de: this.camera.localToWorld(new T.Vector3(.9, 1.5, -4)), a: p.g.localToWorld(new T.Vector3(0, 2.1, .3)) }
  }

  private mide() {
    const w = this.root.clientWidth, h = this.root.clientHeight; if (!w || !h) return
    this.tam = { w, h }; this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.dpr)); this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h; this.camera.fov = w < h * .8 ? 46 : 32; this.camera.updateProjectionMatrix()
  }
  /** Por dónde se va: el sitio y el giro entre los dos puestos más cercanos. */
  private calle(s: number): [number, number, number] {
    const n = STALL_IDS.length - 1, i = Math.max(0, Math.min(n - 1, Math.floor(s))), k = s - i, a = SITIOS[STALL_IDS[i]], b = SITIOS[STALL_IDS[Math.min(n, i + 1)]]
    return [0, 1, 2].map((e) => a[e] + (b[e] - a[e]) * k) as [number, number, number]
  }
  /** Píxeles que tapan la cabecera y los paneles: abajo o, con el móvil tumbado, a la derecha. */
  private tapado() {
    const de = (q: string) => this.root.querySelector<HTMLElement>(q), tumbado = this.tam.h <= 520
    return { arriba: de('[data-arriba]')?.offsetHeight ?? 0, abajo: tumbado ? 0 : de('[data-abajo]')?.offsetHeight ?? 0, derecha: tumbado ? de('.deal')?.offsetWidth ?? 0 : 0 }
  }

  private camara(dt: number) {
    const k = this.quieto || !dt ? 1 : 0, { w, h } = this.tam, cam = this.camera, tan = Math.tan(cam.fov * Math.PI / 360), a = w / h, { arriba, abajo, derecha } = this.tapado()
    if (this.puesto) this.s = k ? STALL_IDS.indexOf(this.puesto) : acerca(this.s, STALL_IDS.indexOf(this.puesto), 4, dt)
    this.cerca = k ? Number(!!this.puesto) : acerca(this.cerca, this.puesto ? 1 : 0, 3.2, dt)
    const u = suave(Math.min(1, this.cerca)), [x, z, ry] = this.calle(this.s), libre = Math.max(.4, (h - arriba - abajo) / h)
    // De lejos se ven un puesto entero y parte de los de al lado. De cerca, retrocede lo justo para que quepa a lo ancho y a lo alto en lo que queda libre.
    const lejos = Math.min(29, Math.max(18, 5.9 / (tan * a))), junto = Math.max(2.55 / (tan * a), 2.5 / (tan * libre)) + .6, d = lejos + (junto - lejos) * u
    const bote = this.quieto ? 0 : Math.sin(this.paso * 5) * .045 * Math.min(1, Math.abs(this.va) * 2)
    cam.position.set(x + Math.sin(ry) * d, F + 5.3 - 1.5 * u + bote, z + Math.cos(ry) * d); cam.lookAt(x - this.va * .5, F + 2.9 + .05 * u, z)
    // Lo que se mira queda en el centro de lo que no tapan los paneles.
    const quiere = (abajo - arriba) / 2; this.sube = k ? quiere : acerca(this.sube, quiere, 7, dt); this.lado = k ? derecha / 2 : acerca(this.lado, derecha / 2, 7, dt); cam.setViewOffset(w, h, this.lado, this.sube, w, h); cam.updateMatrixWorld()
    const L = this.plaza.luz; this.key.target.position.set(x, F + 2, z + 1.5); this.key.position.set(x + L.pos[0], F + 2 + L.pos[1], z + 3.5 + L.pos[2])
  }

  private actualiza(dt: number) {
    const lento = this.quieto ? dt * .35 : dt
    if (!this.puesto && !this.lucha?.movido) { this.va = acerca(this.va, 0, 3, dt); this.s += this.va * dt }
    if (!this.puesto) { const n = STALL_IDS.length - 1 + ORILLA; if (this.s < -ORILLA || this.s > n) { this.s = acerca(this.s, this.s < 0 ? -ORILLA : n, 9, dt); this.va *= .8 } }
    this.paso += Math.abs(this.va) * dt
    this.plaza.update(lento); this.camara(dt)
    for (const id of STALL_IDS) { const { g, tendero: j } = this.plaza.puestos[id]; if (!this.seVe(g, 3)) continue; const o = j.root.getWorldPosition(new T.Vector3()), c = this.camera.position; j.gaze.x = T.MathUtils.clamp(Math.atan2(c.x - o.x, c.z - o.z) - g.rotation.y, -.6, .6); j.update(lento) }
    this.probador?.update(lento); this.sostiene(dt); this.vuela(dt)
    this.charla -= dt; if (this.charla < 0) { this.charla = 5 + Math.random() * 4; if (!this.mano) this.anima() }
  }
  private seVe(o: T.Object3D, r: number) { const f = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse)); return f.intersectsSphere(new T.Sphere(o.getWorldPosition(new T.Vector3()).setY(F + 2.5), r)) }
  private anima() {
    const a = this.plaza.gente.flatMap((v, i) => { const p = this.enPantalla(this.cabeza(i)); return p && p[0] > this.tam.w * .15 && p[0] < this.tam.w * .85 && v.tipo !== 'gato' ? [i] : [] })
    if (a.length) { const i = a[Math.floor(Math.random() * a.length)]; this.alCharlar(i, this.plaza.gente[i].tipo) }
  }

  /** Lleva lo cogido del mostrador a los ojos y de vuelta. */
  private sostiene(dt: number) {
    const { h, w } = this.tam, { arriba, abajo } = this.tapado(), H = 2 * MANO * Math.tan(this.camera.fov * Math.PI / 360), libre = Math.max(.25, (h - arriba - abajo) / h), W = H * w / h
    const velo = this.velo.material; velo.opacity = acerca(velo.opacity, this.mano ? .46 : 0, 6, dt); this.velo.visible = velo.opacity > .01
    const mueve = (c: Cogida) => {
      c.k = Math.max(0, Math.min(1, this.quieto ? Number(!c.vuelve) : c.k + (c.vuelve ? -dt * 2.6 : dt * 2) * (this.ligera ? 1.7 : 1)))
      const k = suave(c.k), o = c.pieza.obj, ropa = !c.casa, talla = Math.min(H * libre * (ropa ? .94 : .70) / c.pieza.alto, W * .66 / c.pieza.ancho)
      const pos = this.camera.localToWorld(new T.Vector3(0, c.talle ? -c.talle.centro * talla : Math.sin(performance.now() * .0016) * .03, -MANO)), q = this.camera.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(this.giro.x, this.giro.y, 0, 'XYZ')))
      if (c.casa) { const a = new T.Vector3(), b = new T.Quaternion(), e = new T.Vector3(); c.casa.updateWorldMatrix(true, false); c.casa.matrixWorld.decompose(a, b, e); o.position.lerpVectors(a, pos, k); o.position.y += Math.sin(k * Math.PI) * .5; o.quaternion.slerpQuaternions(b, q, k); o.scale.setScalar(e.x + (talla - e.x) * k) }
      else { o.position.copy(pos); o.position.y -= (1 - k) * H * .9; o.quaternion.copy(q); o.scale.setScalar(talla) }
    }
    if (this.mano) mueve(this.mano)
    this.vuelven = this.vuelven.filter((c) => { mueve(c); if (c.k > 0) return true; c.suelta(); return false })
  }
  private vuela(dt: number) {
    const m = this.monedas; if (!m) return
    m.t += dt; const o = new T.Object3D(), n = m.malla.count
    for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (m.t - i * .055) / .6)); o.position.lerpVectors(m.de, m.a, k); o.position.y += Math.sin(k * Math.PI) * (1.1 + (i % 3) * .25); o.position.x += Math.sin(i * 2.4) * .5 * Math.sin(k * Math.PI); o.rotation.set(0, m.t * 9 + i, .2); o.scale.setScalar(k <= 0 || k >= 1 ? 0 : 1); o.updateMatrix(); m.malla.setMatrixAt(i, o.matrix) }
    m.malla.instanceMatrix.needsUpdate = true
    if (m.t > .7 + n * .055) { m.malla.removeFromParent(); m.malla.geometry.dispose(); this.monedas = null }
  }

  private cabeza(i: number) { const v = this.plaza.gente[i], s = v.obj.scale.y; return v.obj.position.clone().setY(v.obj.position.y + (v.tipo === 'gato' ? 1.2 : 5.1) * s) }
  /** Punto del mundo en píxeles, o `null` si queda detrás. */
  private enPantalla(p: T.Vector3): [number, number] | null { const v = p.clone().project(this.camera); return v.z > 1 ? null : [(v.x + 1) / 2 * this.tam.w, (1 - v.y) / 2 * this.tam.h] }
  private ancla(que: string, cual: string): T.Vector3 | null {
    const local = (p: PuestoVivo, x: number, y: number, z: number) => p.g.localToWorld(new T.Vector3(x, y, z)), { puestos, gente } = this.plaza
    switch (que) {
      case 'puesto': return local(puestos[cual as StallId], 0, 5.75, 1.2)
      case 'tendero': return local(puestos[cual as StallId], 0, 4.35, -.3)
      case 'vecino': return gente[Number(cual)] ? this.cabeza(Number(cual)) : null
      case 'pieza': { const sitio = findGood(cual), q = sitio && puestos[sitio.stall].piezas.get(cual as GoodId); if (!q) return null; const casa = [this.mano, ...this.vuelven].find((c) => c?.id === cual)?.casa ?? q.obj; return casa.getWorldPosition(new T.Vector3()) }
      default: return null
    }
  }
  /** Coloca rótulos, precios y bocadillos. Primero se mide todo y luego se escribe. */
  private rotula() {
    const { w, h } = this.tam, { arriba, abajo } = this.tapado()
    const sitios = [...this.root.querySelectorAll<HTMLElement>('[data-ancla]')].map((el) => { const [que, ...resto] = el.dataset.ancla!.split(':'), a = this.ancla(que, resto.join(':')); return { el, que, p: a && this.enPantalla(a), ancho: el.offsetWidth, tope: que === 'tendero' || que === 'vecino' ? arriba + (el.firstElementChild as HTMLElement).offsetHeight : 0 } })
    for (const { el, que, p, ancho, tope } of sitios) {
      const fuera = !p || p[0] < -ancho / 2 || p[0] > w + ancho / 2 || p[1] < 0 || p[1] > h - abajo + 30
      el.classList.toggle('fuera', fuera); if (!p) continue
      // Los bocadillos y rótulos no se salen de la pantalla; los precios siguen pegados a su artículo.
      const x = que === 'pieza' || que === 'puesto' ? p[0] : T.MathUtils.clamp(p[0], ancho / 2 + 8, w - ancho / 2 - 8)
      el.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(p[1], tope).toFixed(1)}px)`; el.style.setProperty('--pico', `${(p[0] - x).toFixed(1)}px`)
    }
  }

  private escucha() {
    const c = this.canvas, al = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void) => { c.addEventListener(t, f); this.quita.push(() => c.removeEventListener(t, f)) }
    al('pointerdown', (e) => { if (this.lucha) return; c.setPointerCapture(e.pointerId); this.lucha = { x: e.clientX, y: e.clientY, t: performance.now(), movido: false, id: e.pointerId, de: [e.clientX, e.clientY, e.timeStamp] }; if (!this.puesto) this.va *= .3 })
    al('pointermove', (e) => {
      const l = this.lucha; if (!l || l.id !== e.pointerId) return
      const dx = e.clientX - l.x, dy = e.clientY - l.y; if (!l.movido && Math.hypot(dx, dy) < 9) return
      const ahora = performance.now(), dt = Math.max(8, ahora - l.t) / 1000; l.movido = true; l.x = e.clientX; l.y = e.clientY; l.t = ahora
      if (this.mano) { this.giro.y += dx * .011; this.giro.x = this.probador ? 0 : Math.max(-.7, Math.min(.7, this.giro.x + dy * .007)) }
      else if (!this.puesto) { const ds = -dx / Math.max(150, this.tam.w * .42); this.s += ds; this.va = Math.max(-2.6, Math.min(2.6, this.va * .6 + ds / dt * .4)) }
    })
    const fin = (e: PointerEvent) => { const l = this.lucha; if (!l || l.id !== e.pointerId) return; this.lucha = null; const dx = e.clientX - l.de[0]; if (this.mano && l.movido && e.type === 'pointerup' && e.timeStamp - l.de[2] < GESTO.dura && Math.abs(dx) > GESTO.mide && Math.abs(dx) > Math.abs(e.clientY - l.de[1]) * 1.5) { this.alPasar(dx < 0 ? 1 : -1); return } if (!l.movido && e.type === 'pointerup') { const r = c.getBoundingClientRect(); this.toca(e.clientX - r.left, e.clientY - r.top) } }
    al('pointerup', fin); al('pointercancel', fin)
    const ro = new ResizeObserver(() => this.mide()); ro.observe(this.root); this.quita.push(() => ro.disconnect())
  }
  /** Da un paso hacia un lado, para el teclado. */
  anda(lado: 1 | -1) { if (!this.puesto) this.va = Math.max(-2, Math.min(2, this.va + lado * 1.6)) }

  /** Si ese vecino toca un instrumento. */
  musico(i: number) { return this.plaza.gente[i]?.toca ?? false }
  private toca(x: number, y: number) {
    if (this.mano) return
    let cerca = -1, mejor = 1
    this.plaza.gente.forEach((v, i) => { const a = this.enPantalla(this.cabeza(i)), b = this.enPantalla(v.obj.position); if (!a || !b) return; const alto = Math.max(30, b[1] - a[1]), d = Math.hypot((x - a[0]) / (alto * .30), Math.max(0, a[1] - y, y - b[1]) / 14); if (d < mejor) { mejor = d; cerca = i } })
    if (cerca >= 0) { const v = this.plaza.gente[cerca], p = this.camera.position; v.saluda(p.x, p.z); this.alTocar({ vecino: cerca, tipo: v.tipo }); return }
    const rayo = new T.Raycaster(); rayo.setFromCamera(new T.Vector2(x / this.tam.w * 2 - 1, 1 - y / this.tam.h * 2), this.camera)
    const [id] = STALL_IDS.flatMap((s) => { const p = rayo.ray.intersectBox(this.cajas[s], new T.Vector3()); return p ? [[s, p.distanceTo(this.camera.position)] as const] : [] }).sort((a, b) => a[1] - b[1])[0] ?? []
    if (id) { if (id === this.puesto) this.tendero('saludo'); this.alTocar({ puesto: id }) }
  }

  /** Si el teléfono no llega a unas 40 imágenes por segundo, baja la resolución y luego quita las sombras. */
  private ajusta(ahora: number) {
    const q = this.q; if (!q.n) q.t = ahora; if (++q.n < 60) return
    const ms = (ahora - q.t) / (q.n - 1); this.stats.ms = ms; q.n = 0; if (ms < 25 || ms > 500) return
    if (this.dpr > 1.1) { this.dpr = this.dpr > 1.5 ? 1.5 : 1.1; this.mide() } else this.key.castShadow = false
  }
  arranca() {
    let last = performance.now()
    const loop = (ahora: number) => {
      this.raf = requestAnimationFrame(loop)
      if (document.hidden) { last = ahora; this.q.n = 0; return }
      const dt = Math.max(0, Math.min(.05, (ahora - last) / 1000)); last = ahora
      this.actualiza(dt); this.rotula()
      // Las sombras se rehacen un cuadro de cada tres: la gente se mueve despacio.
      this.renderer.shadowMap.needsUpdate = this.cuadro++ % 3 === 0; this.renderer.render(this.scene, this.camera)
      this.stats.calls = this.renderer.info.render.calls; this.stats.triangles = this.renderer.info.render.triangles; this.ajusta(ahora)
    }
    this.raf = requestAnimationFrame(loop)
  }
  destruye() { this.vivo = false; cancelAnimationFrame(this.raf); this.quita.forEach((f) => f()); this.renderer.dispose(); this.renderer.forceContextLoss() }
}
