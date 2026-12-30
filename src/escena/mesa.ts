import * as T from 'three'
import type { Place } from '../content/places'
import type { CardId, GestureId, Seat } from '../engine'
import { Baraja, rectangulo } from './carta'
import { Jugador } from './jugador'
import { montaLugar } from './lugares'
import { detail, materiales, outline, softRamp } from './materiales'
import { PAL, type Escenario } from './taller'
import { cargaVecinos } from './vecino'

/** Lo que la mesa necesita saber de la partida. Solo llega lo que el jugador puede ver. */
export interface EstadoMesa {
  /** A quién miras. */
  mira: Seat | null
  /** Seña que hace quien miras. */
  gesto: GestureId | null
  /** A quién mira él. */
  miraA: Seat | null
  /** Cartas que le quedan a cada asiento. */
  cuantas: readonly number[]
  /** Cartas sobre el tapete. */
  ronda: readonly { seat: Seat; card: CardId }[]
  /** La que va ganando. */
  gana: CardId | null
  /** Quién se lleva la ronda, cuando ya está completa. */
  ganador: 0 | 1 | null
  /** Quién habla ahora. */
  hablan: readonly Seat[]
}

type Rival = 1 | 2 | 3
const RIVALES: readonly Rival[] = [1, 2, 3]
/** Sitio de cada uno: x, z, giro y tamaño. */
const SITIO: Record<Rival, { x: number; z: number; giro: number; s: number }> = { 1: { x: 2.78, z: -.5, giro: -.62, s: .80 }, 2: { x: 0, z: -4.3, giro: 0, s: .95 }, 3: { x: -2.78, z: -.5, giro: .62, s: .80 } }
/** Hacia dónde gira la mirada para ver a cada asiento. `null`: la mesa. */
const VISTA: Record<Rival, Record<'mesa' | Seat, [number, number]>> = {
  1: { mesa: [-.22, .24], 0: [.30, .02], 1: [0, 0], 2: [-.95, .02], 3: [-.62, .02] },
  2: { mesa: [0, .24], 0: [0, .06], 1: [.75, .06], 2: [0, 0], 3: [-.75, .06] },
  3: { mesa: [.22, .24], 0: [-.30, .02], 1: [.62, .02], 2: [.95, .02], 3: [0, 0] },
}
/** Dónde cae la carta de cada uno sobre el tapete: x, z y giro. */
const TAPETE: Record<Seat, [number, number, number]> = { 0: [0, 3.4, .03], 1: [1.5, 2.0, -.14], 2: [0, -.05, -.05], 3: [-1.5, 2.0, .16] }
const ALTO = 2.42
/** Las cartas jugadas se levantan un poco hacia ti, para que se lean bien. */
const INCLINA = .42
/** Orden y distancia de las cartas jugadas cuando miras a alguien. */
const FILA: readonly Seat[] = [3, 2, 0, 1], DELANTE = 2.55

interface Vuelo { c: T.Group; t: number; v: number; a: T.Vector3; q: T.Quaternion; s: number; b: T.Vector3; e: T.Quaternion; fin: number; arco: number; listo?: () => void }

export class Mesa {
  private renderer: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(30, 1, .5, 130)
  private jugadores = {} as Record<Rival, Jugador>
  private abanicos = {} as Record<Rival, T.Group[]>
  private baraja = new Baraja()
  private lugar!: Escenario
  private key = new T.DirectionalLight()
  private marco: T.Mesh
  private estado: EstadoMesa = { mira: null, gesto: null, miraA: null, cuantas: [3, 3, 3, 3], ronda: [], gana: null, ganador: null, hablan: [] }
  private jugadas = new Map<CardId, { seat: Seat; obj: T.Group | null }>()
  private mano = new Map<CardId, T.Group | null>()
  private vuelos: Vuelo[] = []
  private casa = { p: new T.Vector3(), t: new T.Vector3() }
  private pose = { p: new T.Vector3(), t: new T.Vector3() }
  private yaw = 0
  private drag: { x: number; yaw: number; on: boolean; id: number } | null = null
  private calma = 1
  private foco = 0
  private ultima: Rival = 2
  private dpr = 2
  private aspecto = 1
  private raf = 0
  private pausa = false
  private quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
  private q = { n: 0, t: 0 }
  private quita: (() => void)[] = []
  private root: HTMLElement
  private canvas: HTMLCanvasElement
  /** Para comprobar el rendimiento. */
  stats = { calls: 0, triangles: 0, ms: 0 }

  /** `root` contiene el lienzo, el tapete (`.felt`), los asientos (`[data-seat]`) y tu mano (`[data-card]`). */
  constructor(root: HTMLElement, canvas: HTMLCanvasElement) {
    this.root = root; this.canvas = canvas
    const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping; r.toneMappingExposure = 1.12
    this.scene.add(this.camera)
    this.marco = new T.Mesh(new T.ShapeGeometry(rectangulo(1.12, 1.66, .1), 6), new T.MeshBasicMaterial({ color: 0xffc53a })); this.marco.visible = false
  }

  /** Descarga y monta todo. Si algo falla, quien la usa vuelve a la mesa plana. */
  async carga(reparto: readonly string[], place: Place) {
    const mats = materiales()
    const [gente] = await Promise.all([Promise.all(RIVALES.map((s) => Jugador.crea(reparto[s - 1], mats))), this.baraja.prepara(), cargaVecinos()])
    this.entorno(); this.luces(place); this.tablero()
    RIVALES.forEach((s, i) => {
      const ch = this.jugadores[s] = gente[i], p = SITIO[s]
      ch.root.position.set(p.x, ALTO * p.s, p.z); ch.root.rotation.y = p.giro; ch.root.scale.setScalar(p.s); this.scene.add(ch.root)
      this.abanicos[s] = [0, 1, 2].map((k) => { const c = this.baraja.tapada(); c.position.set((k - 1) * .30, -2.10 - Math.abs(k - 1) * .05, 1.42 + k * .02); c.rotation.set(-.32, 0, (1 - k) * .17); c.scale.setScalar(.66); ch.root.add(c); return c })
    })
    this.escucha(); this.mide(); this.pose.p.copy(this.casa.p); this.pose.t.copy(this.casa.t)
    await this.renderer.compileAsync(this.scene, this.camera)
  }

  /** Reflejos suaves para los ojos y el oro de las cartas. */
  private entorno() {
    const env = new T.Scene(), pm = new T.PMREMGenerator(this.renderer)
    const add = (c: string, i: number, s: [number, number, number], p: [number, number, number]) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); env.add(m) }
    add('#6e5a48', .55, [20, 20, 20], [0, 0, 0]); add('#fff1d8', 7, [5, .1, 4], [-3, 8, 3]); add('#ffdfae', 5, [4, 4, .1], [0, 3, -9]); add('#bcd4ff', 2.5, [.1, 5, 5], [9, 3, 2])
    this.scene.environment = pm.fromScene(env, .04).texture; pm.dispose()
  }
  private luces(place: Place) {
    this.lugar = montaLugar(place); this.scene.add(this.lugar.group)
    const L = this.lugar.luz, hemi = new T.HemisphereLight(L.cielo, L.suelo, L.h * 2.15), rim = new T.DirectionalLight(L.contra, .3), key = this.key
    key.color.set(L.sol); key.intensity = L.k * .74; key.position.set(...L.pos); key.castShadow = true; key.shadow.mapSize.set(1024, 1024)
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 7, bottom: -6, near: 1, far: 28 }); key.shadow.bias = -.0008; key.shadow.normalBias = .035; key.shadow.radius = 3
    rim.position.set(2, 6, -8); for (const l of [hemi, key, rim]) { l.layers.enable(1); this.scene.add(l) }
    this.scene.environmentIntensity = L.env; this.scene.fog = new T.Fog(L.niebla, 24, 62)
  }
  private tablero() {
    const ink = outline(.025), mat = (c: number, k: 'wood' | 'cloth') => detail(new T.MeshToonMaterial({ color: c, gradientMap: softRamp }), k, { ao: false, bump: k === 'wood' ? 1.1 : .7, rim: .12 })
    const tabla = (w: number, d: number, r: number, h: number, m: T.Material, y: number, sombra: boolean) => {
      const g = new T.ExtrudeGeometry(rectangulo(w, d, r), { depth: h, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 4, curveSegments: 20 }).rotateX(-Math.PI / 2)
      const o = new T.Mesh(g, m); o.position.set(0, y, .7); o.castShadow = sombra; o.receiveShadow = true; o.add(new T.Mesh(g, ink)); this.scene.add(o)
    }
    tabla(7.5, 9.2, 1.3, .22, mat(PAL.mesa, 'wood'), -.36, true); tabla(6.7, 8.4, 1.05, .02, mat(PAL.tapete, 'cloth'), -.10, false)
  }

  private escucha() {
    const on = <E extends Event>(el: EventTarget, tipo: string, f: (e: E) => void) => { el.addEventListener(tipo, f as EventListener); this.quita.push(() => el.removeEventListener(tipo, f as EventListener)) }
    const ro = new ResizeObserver(() => this.mide()); ro.observe(this.root); const felt = this.root.querySelector('.felt'); if (felt) ro.observe(felt); this.quita.push(() => ro.disconnect())
    // Se arrastra desde cualquier sitio de la mesa, también desde las caras.
    on<PointerEvent>(this.root, 'pointerdown', (e) => { if (!this.estado.mira && !(e.target as Element).closest('.mine, .score')) this.drag = { x: e.clientX, yaw: this.yaw, on: false, id: e.pointerId } })
    on<PointerEvent>(window, 'pointermove', (e) => { const d = this.drag; if (!d || d.id !== e.pointerId) return; const q = e.clientX - d.x; if (Math.abs(q) > 9) d.on = true; if (d.on) { this.yaw = T.MathUtils.clamp(d.yaw - (q / this.canvas.clientWidth) * 1.3, -.62, .62); this.encuadra() } })
    for (const t of ['pointerup', 'pointercancel']) on(window, t, () => { this.drag = this.drag?.on ? { ...this.drag, id: -1 } : null; setTimeout(() => { if (this.drag?.id === -1) this.drag = null }) })
    // Arrastrar para mirar alrededor no cuenta como tocar a un jugador.
    const click = (e: Event) => { if (this.drag?.on) { e.stopPropagation(); e.preventDefault() } }
    this.root.addEventListener('click', click, true); this.quita.push(() => this.root.removeEventListener('click', click, true))
  }

  /** Aplica el estado de la partida: cartas, miradas, señas y voces. */
  pon(nuevo: EstadoMesa) {
    const antes = this.estado; this.estado = nuevo
    for (const s of RIVALES) {
      const ch = this.jugadores[s]
      ch.gesto(nuevo.mira === s ? nuevo.gesto : null)
      if (nuevo.hablan.includes(s) && !antes.hablan.includes(s)) ch.habla()
      this.abanicos[s].forEach((c, i) => { c.visible = i < nuevo.cuantas[s] })
    }
    if (nuevo.mira !== null && antes.mira === null) { this.yaw = 0; this.encuadra() }
    if (nuevo.ganador !== null && antes.ganador === null) for (const s of RIVALES) if ((s % 2) === nuevo.ganador) this.jugadores[s].asiente()
    const quedan = new Set(nuevo.ronda.map((p) => p.card))
    for (const [id, j] of this.jugadas) if (!quedan.has(id)) { this.jugadas.delete(id); if (j.obj) this.recoge(j.obj, antes.ganador) }
    for (const { seat, card } of nuevo.ronda) if (!this.jugadas.has(card)) void this.tira(seat, card)
  }

  private async tira(seat: Seat, card: CardId) {
    const ficha: { seat: Seat; obj: T.Group | null } = { seat, obj: null }; this.jugadas.set(card, ficha)
    const propia = this.mano.get(card), c = propia ?? await this.baraja.carta(card)
    if (this.jugadas.get(card) !== ficha) { c.removeFromParent(); return }
    if (propia) { this.mano.delete(card); this.scene.attach(c) }
    else if (seat === 0) { c.position.set(0, 1.4, 6); c.scale.setScalar(.9); this.scene.add(c) }
    else { const o = this.abanicos[seat as Rival][1]; o.getWorldPosition(c.position); o.getWorldQuaternion(c.quaternion); c.scale.setScalar(.6); this.scene.add(c) }
    c.traverse((o) => o.layers.set(0)); ficha.obj = c
    const [x, z, giro] = TAPETE[seat], n = this.jugadas.size
    const e = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2 + INCLINA, 0, giro, 'YXZ'))
    this.vuelos.push({ c, t: 0, v: 2.1, a: c.position.clone(), q: c.quaternion.clone(), s: c.scale.x, b: new T.Vector3(x, .46 + n * .01, z), e, fin: 1.32, arco: seat === 0 ? .5 : .9 })
  }
  private recoge(c: T.Group, ganador: 0 | 1 | null) {
    this.vuelos = this.vuelos.filter((v) => v.c !== c)
    const x = ganador === null ? 0 : c.position.x * .3, z = ganador === 0 ? 7 : ganador === 1 ? -3.4 : 1
    this.vuelos.push({ c, t: 0, v: 3, a: c.position.clone(), q: c.quaternion.clone(), s: c.scale.x, b: new T.Vector3(x, .2, z), e: new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, .4)), fin: .3, arco: .2, listo: () => c.removeFromParent() })
  }

  private mide() {
    const w = this.root.clientWidth, h = this.root.clientHeight, felt = this.root.querySelector('.felt')
    if (!w || !h || !felt) return
    const a = this.root.getBoundingClientRect(), f = felt.getBoundingClientRect()
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.dpr)); this.renderer.setSize(w, h, false)
    // El lienzo ocupa toda la pantalla, pero la mesa se centra en el hueco que dejan el marcador y tu mano.
    const libre = Math.max(120, f.height), centro = f.top - a.top + f.height / 2
    this.camera.aspect = w / h; this.camera.fov = (2 * Math.atan((Math.tan(Math.PI / 12) * h) / libre) * 180) / Math.PI
    this.camera.setViewOffset(w, h, 0, h / 2 - centro, w, h); this.aspecto = w / libre; this.encuadra()
  }
  /** La cámara retrocede lo justo para que quepan los tres. */
  private encuadra() {
    const t = Math.tan(Math.PI / 12), a = this.aspecto, d = Math.max(3.95 / (t * a), 13.6)
    const dir = new T.Vector3(Math.sin(this.yaw), .40, Math.cos(this.yaw)).normalize()
    this.casa.t.set(0, .95, -.55); this.casa.p.copy(this.casa.t).addScaledVector(dir, d)
  }

  private actualiza(dt: number) {
    const { mira, miraA } = this.estado, ahora = performance.now(); let P = this.casa.p, L = this.casa.t
    if (mira) {
      const s = SITIO[mira as Rival], d = Math.max(8.6, 2.15 / (Math.tan(Math.PI / 12) * this.aspecto)) * s.s / .85, h = new T.Vector3(s.x, (ALTO - .62) * s.s, s.z)
      P = h.clone().add(new T.Vector3(Math.sin(s.giro * .55) * d, d * .16, Math.cos(s.giro * .55) * d)); L = h.clone().add(new T.Vector3(0, -.45, 0))
    }
    const k = this.quieto ? 1 : 1 - Math.exp(-5.5 * dt); this.pose.p.lerp(P, k); this.pose.t.lerp(L, k); this.camera.position.copy(this.pose.p); this.camera.lookAt(this.pose.t); this.camera.updateMatrixWorld()
    for (const s of RIVALES) {
      // De quien no miras no se sabe qué hace: solo se le ve atento a la mesa.
      const v = VISTA[s][mira === s && miraA !== null ? miraA : 'mesa'], ch = this.jugadores[s]
      ch.gaze = { x: v[0] + (mira === s ? 0 : Math.sin(ahora / 2600 + s * 2) * .12), y: v[1] }; ch.update(dt)
    }
    // El entorno sigue vivo, pero se calma cuando miras a alguien.
    this.calma += ((this.quieto ? 0 : mira ? .4 : 1) - this.calma) * Math.min(1, dt * 2); this.lugar.update(dt * this.calma)
    const dm = this.pose.p.distanceTo(this.pose.t), fog = this.scene.fog as T.Fog; fog.near = dm + 4; fog.far = dm + (mira ? 24 : 36)
    this.colocaMano(ahora)
    this.vuelos = this.vuelos.filter((q) => {
      q.t = this.quieto ? 1 : Math.min(1, q.t + dt * q.v); const e = 1 - (1 - q.t) ** 3
      q.c.position.lerpVectors(q.a, q.b, e); q.c.position.y += Math.sin(e * Math.PI) * q.arco; q.c.quaternion.slerpQuaternions(q.q, q.e, e); q.c.scale.setScalar(q.s + (q.fin - q.s) * e)
      if (q.t === 1) q.listo?.(); return q.t < 1
    })
    // Al mirar a alguien, las cartas se ponen en fila delante de él: se siguen leyendo y no le tapan.
    if (mira) this.ultima = mira as Rival
    this.foco = this.quieto ? (mira ? 1 : 0) : this.foco + ((mira ? 1 : 0) - this.foco) * Math.min(1, dt * 7)
    let n = 0
    for (const { seat, obj } of this.jugadas.values()) { n++; if (!obj || this.vuelos.some((v) => v.c === obj)) continue; const k = this.foco, [x, z, giro] = TAPETE[seat], s = SITIO[this.ultima], a = s.giro * .55, f = (FILA.indexOf(seat) - 1.5) * .57, m = T.MathUtils.lerp; obj.rotation.set(-Math.PI / 2 + m(INCLINA, .5, k), a * k, giro * (1 - k), 'YXZ'); obj.position.set(m(x, s.x + Math.sin(a) * DELANTE + Math.cos(a) * f, k), m(.46 + n * .01, .24, k), m(z, s.z + Math.cos(a) * DELANTE - Math.sin(a) * f, k)); obj.scale.setScalar(m(1.32, .54, k)) }
    const g = this.estado.gana && this.jugadas.get(this.estado.gana)?.obj; this.marco.visible = !!g && !this.vuelos.some((v) => v.c === g)
    if (g && this.marco.parent !== g) { g.add(this.marco); this.marco.position.z = -.016 }
  }

  /** Tus cartas se dibujan justo donde están sus botones: el botón recibe el toque y el teclado. */
  private colocaMano(ahora: number) {
    const base = this.root.getBoundingClientRect(), vistas = new Set<CardId>(), z = 6, p = new T.Vector3()
    const botones = [...this.root.querySelectorAll<HTMLElement>('[data-card]')].map((el) => ({ id: el.dataset.card as CardId, r: el.getBoundingClientRect() }))
    const punto = (x: number, y: number) => { p.set(((x - base.left) / base.width) * 2 - 1, 1 - ((y - base.top) / base.height) * 2, .5).applyMatrix4(this.camera.projectionMatrixInverse); return p.multiplyScalar(-z / p.z) }
    for (const { id, r } of botones) {
      vistas.add(id)
      if (!this.mano.has(id)) {
        this.mano.set(id, null)
        void this.baraja.carta(id).then((c) => { if (this.mano.has(id) && !this.mano.get(id)) { c.traverse((o) => { o.layers.set(1); o.castShadow = false }); this.mano.set(id, c); this.camera.add(c) } })
      }
      const c = this.mano.get(id); if (!c || !r.width) continue
      const a = punto(r.left, r.top).x, b = punto(r.right, r.top).x, m = punto((r.left + r.right) / 2, (r.top + r.bottom) / 2)
      c.position.set(m.x, m.y, -z); c.rotation.set(-.05, 0, this.quieto ? 0 : Math.sin(ahora / 1400 + r.left) * .006); c.scale.setScalar(b - a)
    }
    for (const [id, c] of this.mano) if (!vistas.has(id) && !this.jugadas.has(id) && !this.estado.ronda.some((x) => x.card === id)) { c?.removeFromParent(); this.mano.delete(id) }
  }

  /** Nombres, bocadillos y botones siguen a cada cabeza. */
  private rotula() {
    const felt = this.root.querySelector('.felt'); if (!felt) return
    const b = this.root.getBoundingClientRect(), f = felt.getBoundingClientRect(), v = new T.Vector3()
    const px = (x: number, y: number, z: number) => { v.set(x, y, z).project(this.camera); return [((v.x + 1) / 2) * b.width + b.left - f.left, ((1 - v.y) / 2) * b.height + b.top - f.top] }
    // Primero se mide todo y luego se escribe, para no recalcular la página varias veces.
    const asientos = [...felt.querySelectorAll<HTMLElement>('[data-seat]')].map((el) => ({ el, ancho: Math.max(0, ...[...el.querySelectorAll<HTMLElement>('.name, .caption')].map((n) => n.offsetWidth)) }))
    for (const { el, ancho } of asientos) {
      const s = SITIO[Number(el.dataset.seat) as Rival], y = ALTO * s.s, [x, cy] = px(s.x, y, s.z), [, top] = px(s.x, y + 1.35 * s.s, s.z), r = Math.abs(cy - top) * 1.02
      const fuera = x < -8 || x > f.width + 8 || cy > f.height + 30 || cy < -20
      el.classList.toggle('fuera', fuera)
      el.style.setProperty('--x', `${T.MathUtils.clamp(x, 0, f.width).toFixed(1)}px`); el.style.setProperty('--y', `${T.MathUtils.clamp(cy, fuera ? 40 : Math.min(r + 36, f.height * .7), f.height - 30).toFixed(1)}px`); el.style.setProperty('--r', `${r.toFixed(1)}px`)
      const medio = ancho / 2 + 6; el.style.setProperty('--n', `${(T.MathUtils.clamp(x, medio, f.width - medio) - x).toFixed(1)}px`)
      // La zona que se toca no se sale de la pantalla.
      const izq = Math.max(-r * .95, 1 - x); el.style.setProperty('--i', `${izq.toFixed(1)}px`); el.style.setProperty('--w', `${Math.max(24, Math.min(r * .95, f.width - 1 - x) - izq).toFixed(1)}px`)
      el.dataset.lado = x < f.width * .36 ? 'izq' : x > f.width * .64 ? 'der' : 'medio'
    }
  }

  private dibuja() {
    const r = this.renderer; r.setClearColor(this.lugar.luz.fondo); r.autoClear = true; this.camera.layers.set(0); r.render(this.scene, this.camera)
    this.stats.calls = r.info.render.calls; this.stats.triangles = r.info.render.triangles
    // La mano va en una segunda pasada, siempre por delante de la mesa.
    r.autoClear = false; r.clearDepth(); r.shadowMap.autoUpdate = false; this.camera.layers.set(1); r.render(this.scene, this.camera); r.shadowMap.autoUpdate = true
  }
  /** Si el teléfono no llega a unas 40 imágenes por segundo, baja la resolución y luego quita las sombras. */
  private ajusta(ahora: number) {
    const q = this.q; if (!q.n) q.t = ahora; if (++q.n < 75) return
    const ms = (ahora - q.t) / (q.n - 1); this.stats.ms = ms; q.n = 0; if (ms < 25 || ms > 500) return
    if (this.dpr > 1.1) { this.dpr = this.dpr > 1.5 ? 1.5 : 1.1; this.mide() } else this.key.castShadow = false
  }

  detente(si: boolean) { this.pausa = si }
  arranca() {
    let last = performance.now()
    const loop = (ahora: number) => {
      this.raf = requestAnimationFrame(loop)
      if (this.pausa || document.hidden) { last = ahora; this.q.n = 0; return }
      const dt = Math.max(0, Math.min(.05, (ahora - last) / 1000)); last = ahora
      this.actualiza(dt); this.rotula(); this.dibuja(); this.ajusta(ahora)
    }
    this.raf = requestAnimationFrame(loop)
  }
  destruye() { cancelAnimationFrame(this.raf); this.quita.forEach((f) => f()); this.renderer.dispose(); this.renderer.forceContextLoss() }
}
