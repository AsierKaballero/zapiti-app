import * as T from 'three'
import type { Gift, GiftId } from '../clans/clans'
import type { Variant } from '../content/places'
import type { FamilyId, TellId } from '../content/styles'
import { strength, type CardId, type GestureId, type Seat, type Team } from '../engine'
import type { Back, Felt, PrizeIds } from '../content/prizes'
import { ALTO_CARTA, Baraja, posa, rectangulo } from './carta'
import { sinAmontonar } from './regalos'
import type { ExpressionId, Treat } from '../table'
import type { Traits } from '../profile/traits'
import { Convites } from './convites'
import { Jugador } from './jugador'
import { montaLugar } from './lugares'
import { detail, materiales, outline, softRamp, textura } from './materiales'
import { tapete } from '../ui/labrado/tapetes'
import { AL_EXPRESAR, HUMOR } from './reacciones'
import { silla } from './silla'
import { F, PAL, type Escenario } from './taller'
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
  /** Gesto delator de quien miras, y si asiente porque ha visto tu seña. */
  delata: TellId | null
  asiente: boolean
  /** Expectación, de 0 a 3. */
  tension: number
  /** Carta que acaba de sorprender a la mesa. */
  brilla: CardId | null
  /** Quién gana la mano y con cuánta fuerza se celebra, de 0 a 1. */
  final: { winner: Team; force: number } | null
  /** Lo que expresa cada uno a la vista de todos, con su número para no repetirlo. */
  expresan: readonly { id: number; seat: Seat; que: ExpressionId }[]
  /** Lo que hay convidado sobre la mesa. */
  convites: readonly Treat[]
  /** Número de mano. */
  mano: number
}

/** Quién ocupa un asiento: su modelo y su carácter. */
export interface Sentado { id: string; humor: FamilyId }

/** Quien representa al jugador, con lo que lleva puesto. */
export interface Propio { id: string; atuendo: string | null; rasgos: Traits | null }

type Rival = 1 | 2 | 3
const RIVALES: readonly Rival[] = [1, 2, 3]
/** Sitio de cada uno: x, z, giro y tamaño. */
const SITIO: Record<Rival, { x: number; z: number; giro: number; s: number }> = { 1: { x: 3.14, z: .30, giro: -.92, s: .80 }, 2: { x: 0, z: -3.78, giro: 0, s: .92 }, 3: { x: -3.14, z: .30, giro: .92, s: .80 } }
/** El tuyo: de espaldas a la cámara y hacia una esquina, para que no tape las cartas. */
const MIO = { x: -1.95, z: 6.3, giro: Math.PI - .32, s: .74 }
/** Al abrir la mesa se te ve de frente unos segundos y luego la cámara pasa a tu espalda. */
const APERTURA = { p: new T.Vector3(1.6, 3.4, -2.2), t: new T.Vector3(-1.5, 1.35, 6), quieta: 1.6 }
/** Tablero: ancho, fondo y centro. Cada uno se sienta fuera de su borde. */
const TABLA = { w: 4.6, d: 8.2, z: 1.0 }
/** Dónde cae la carta de cada uno sobre el tapete: x, z y giro. */
const TAPETE: Record<Seat, [number, number, number]> = { 0: [.06, 3.55, .05], 1: [1.22, 1.75, -.16], 2: [-.05, .02, -.06], 3: [-1.22, 1.75, .13] }
const ALTO = 2.42
/** Orden y distancia de las cartas jugadas cuando miras a alguien. */
const FILA: readonly Seat[] = [3, 2, 0, 1], DELANTE = 2.55

/** Tamaño de las cartas echadas. */
const GRANDE = 1.46
interface Pose { p: T.Vector3; q: T.Quaternion; s: number }
interface Ficha { seat: Seat; n: number; obj: T.Group | null; /** Segundos desde que tocó la mesa. */ posada: number; fuerza: number }
/** Filo dorado que asoma por detrás de una carta: la que va ganando y las tuyas cuando te toca. */
const marcoDorado = (() => {
  const forma = new T.ShapeGeometry(rectangulo(1.1, 1.64, .1), 6), oro = new T.MeshBasicMaterial({ color: 0xffc53a })
  return () => { const m = new T.Mesh(forma, oro); m.name = 'marco'; m.position.z = -.034; return m }
})()
/** Una carta que se echa: se coge, se levanta y se planta en la mesa. */
interface Echada { f: Ficha; c: T.Group; t: number; dura: number; coge: number; alto: number; a: Pose }
/** Una carta que se recoge al acabar la ronda. */
interface Recogida { c: T.Group; t: number; a: Pose; b: T.Vector3; giro: number }
const suave = (a: number, b: number, x: number) => { const k = T.MathUtils.clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k) }

export class Mesa {
  private renderer: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(30, 1, 2, 130)
  private jugadores = {} as Record<Rival, Jugador>
  private yo: Jugador | null = null
  private abanicos = {} as Record<Rival, T.Group[]>
  /** Segundos que le quedan al plano de apertura. */
  private apertura = 0
  private misCartas: T.Group[] = []
  private baraja = new Baraja()
  private lugar!: Escenario
  private key = new T.DirectionalLight()
  private marco: T.Mesh
  private estado: EstadoMesa = { mira: null, gesto: null, miraA: null, cuantas: [3, 3, 3, 3], ronda: [], gana: null, ganador: null, hablan: [], delata: null, asiente: false, tension: 0, brilla: null, final: null, expresan: [], convites: [], mano: 0 }
  private reparto: readonly Sentado[] = []
  private convites = new Convites()
  private jugadas = new Map<CardId, Ficha>()
  private mano = new Map<CardId, T.Group | null>()
  private echadas: Echada[] = []
  private recogidas: Recogida[] = []
  private polvo: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>
  private temblor = 0
  private casa = { p: new T.Vector3(), t: new T.Vector3() }
  private pose = { p: new T.Vector3(), t: new T.Vector3() }
  private yaw = 0
  private drag: { x: number; yaw: number; on: boolean; id: number } | null = null
  private calma = 1
  private foco = 0
  private ultima: Rival = 2
  private dpr = 2
  private aspecto = 1
  /** En horizontal la mesa llega al borde de abajo: al mirar a alguien hay que alejarse para que se vean las cartas echadas. */
  private alBorde = false
  private raf = 0
  private pausa = false
  private quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
  private q = { n: 0, t: 0 }
  private quita: (() => void)[] = []
  private root: HTMLElement
  private canvas: HTMLCanvasElement
  /** Avisa cuando una carta toca la mesa: su fuerza y de quién es. */
  alGolpear: (fuerza: number, seat: Seat) => void = () => {}
  private luzBase: [T.Light, number][] = []
  private penumbra = 0
  /** Para comprobar el rendimiento. */
  stats = { calls: 0, triangles: 0, ms: 0 }

  /** `root` contiene el lienzo, el tapete (`.felt`), los asientos (`[data-seat]`) y tu mano (`[data-card]`). */
  constructor(root: HTMLElement, canvas: HTMLCanvasElement) {
    this.root = root; this.canvas = canvas
    const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping; r.toneMappingExposure = 1.12
    this.scene.add(this.camera)
    this.marco = marcoDorado(); this.marco.visible = false
    this.polvo = new T.Mesh(new T.RingGeometry(.86, 1, 40), new T.MeshBasicMaterial({ color: 0xfff3d2, transparent: true, opacity: 0, depthWrite: false })); this.polvo.rotation.x = -Math.PI / 2; this.scene.add(this.polvo)
  }

  /** Descarga y monta todo. Si algo falla, quien la usa vuelve a la mesa plana. */
  async carga(reparto: readonly Sentado[], place: Variant, felt: Felt, reverso: Back, sierra: readonly CardId[], regalos: readonly Gift[], celebracion: PrizeIds['celebration'], propio: Propio | null = null, presenta = false) {
    const mats = materiales()
    const [gente, yo] = await Promise.all([Promise.all(RIVALES.map((s) => Jugador.crea(reparto[s - 1].id, mats))), propio && Jugador.crea(propio.id, mats, propio), this.baraja.prepara(reverso, sierra), cargaVecinos()])
    // El turno sale de quién se sienta: no cambia si la mesa se vuelve a montar a mitad de partida.
    const turno = reparto.map((c) => c.id).join('').split('').reduce((n, l) => n + l.charCodeAt(0), 0)
    this.reparto = reparto; this.scene.add(this.convites.group)
    this.entorno(); this.luces(place, sinAmontonar(regalos.map((g) => g.id), turno), celebracion); this.tablero(felt)
    const sienta = (ch: Jugador, p: { x: number; z: number; giro: number; s: number }) => {
      ch.root.position.set(p.x, ALTO * p.s, p.z); ch.root.rotation.y = p.giro; ch.root.scale.setScalar(p.s); ch.root.add(silla((F - ALTO * p.s) / p.s)); this.scene.add(ch.root)
      return [0, 1, 2].map((k) => { const c = this.baraja.tapada(); c.position.set(-.42 + (k - 1) * .22, 2.16 - Math.abs(k - 1) * .04, 1.20 + k * .025); c.rotation.set(-.20, 0, (1 - k) * .24); c.scale.setScalar(.62); ch.busto.add(c); return c })
    }
    RIVALES.forEach((s, i) => { const ch = this.jugadores[s] = gente[i]; ch.alza = .17; this.abanicos[s] = sienta(ch, SITIO[s]) })
    if (yo) { this.yo = yo; this.misCartas = sienta(yo, MIO) }
    this.escucha(); this.mide(); this.pose.p.copy(this.casa.p); this.pose.t.copy(this.casa.t)
    if (yo && presenta && !this.quieto) { this.apertura = APERTURA.quieta; this.pose.p.copy(APERTURA.p); this.pose.t.copy(APERTURA.t) }
    await this.renderer.compileAsync(this.scene, this.camera)
  }

  /** Reflejos suaves para los ojos y el oro de las cartas. */
  private entorno() {
    const env = new T.Scene(), pm = new T.PMREMGenerator(this.renderer)
    const add = (c: string, i: number, s: [number, number, number], p: [number, number, number]) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); env.add(m) }
    add('#6e5a48', .55, [20, 20, 20], [0, 0, 0]); add('#fff1d8', 7, [5, .1, 4], [-3, 8, 3]); add('#ffdfae', 5, [4, 4, .1], [0, 3, -9]); add('#bcd4ff', 2.5, [.1, 5, 5], [9, 3, 2])
    this.scene.environment = pm.fromScene(env, .04).texture; pm.dispose()
  }
  private luces(place: Variant, regalos: readonly GiftId[], celebracion: PrizeIds['celebration']) {
    this.lugar = montaLugar(place, regalos, celebracion); this.scene.add(this.lugar.group)
    const L = this.lugar.luz, hemi = new T.HemisphereLight(L.cielo, L.suelo, L.h * 2.15), rim = new T.DirectionalLight(L.contra, .3), key = this.key
    key.color.set(L.sol); key.intensity = L.k * .74; key.position.set(...L.pos); key.castShadow = true; key.shadow.mapSize.set(1280, 1280)
    Object.assign(key.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -8, near: 1, far: 32 }); key.shadow.bias = -.0008; key.shadow.normalBias = .035; key.shadow.radius = 3
    rim.position.set(2, 6, -8); for (const l of [hemi, key, rim]) { l.layers.enable(1); this.scene.add(l) }
    this.luzBase = [hemi, key].map((l) => [l, l.intensity])
    this.scene.environmentIntensity = L.env; this.scene.fog = new T.Fog(L.niebla, 24, 62)
    // El suelo recibe la sombra de la mesa, las sillas y la gente.
    const suelo = new T.Mesh(new T.PlaneGeometry(26, 24), new T.ShadowMaterial({ color: 0x2a120a, opacity: .34 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, F + .03, 1); suelo.receiveShadow = true; suelo.renderOrder = 2; this.scene.add(suelo)
  }
  private tablero(felt: Felt) {
    const ink = outline(.025), mat = (c: T.ColorRepresentation, k: 'wood' | 'cloth') => detail(new T.MeshToonMaterial({ color: c, gradientMap: softRamp }), k, { ao: false, bump: k === 'wood' ? 1.1 : .7, rim: .12 })
    const tabla = (w: number, d: number, r: number, h: number, m: T.Material, y: number, sombra: boolean) => {
      const g = new T.ExtrudeGeometry(rectangulo(w, d, r), { depth: h, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 4, curveSegments: 20 }).rotateX(-Math.PI / 2)
      const o = new T.Mesh(g, m); o.position.set(0, y, TABLA.z); o.castShadow = sombra; o.receiveShadow = true; o.add(new T.Mesh(g, ink)); this.scene.add(o)
    }
    tabla(TABLA.w, TABLA.d, .9, .22, mat(PAL.mesa, 'wood'), -.36, true); tabla(TABLA.w - .62, TABLA.d - .62, .66, .02, mat(felt.color, 'cloth'), -.10, false)
    // El dibujo en relieve cubre el paño y recibe las mismas sombras.
    const w = TABLA.w - .62, d = TABLA.d - .62, dibujo = new T.Mesh(new T.ShapeGeometry(rectangulo(w, d, .66), 20), new T.MeshToonMaterial({ map: textura(tapete(felt, 640, Math.round((640 * d) / w))), gradientMap: softRamp })), p = dibujo.geometry.attributes.position, uv = dibujo.geometry.attributes.uv
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / d + .5)
    dibujo.rotation.x = -Math.PI / 2; dibujo.position.set(0, .003, TABLA.z); dibujo.receiveShadow = true; this.scene.add(dibujo)
    // Pata central, para que la mesa se apoye en el suelo.
    const pata = new T.Mesh(new T.CylinderGeometry(.38, .62, -F - .4, 14), mat(PAL.mesa, 'wood')); pata.position.set(0, (F - .4) / 2, TABLA.z - 1); pata.add(new T.Mesh(pata.geometry, ink)); this.scene.add(pata)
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
      ch.gesto(nuevo.mira === s ? nuevo.gesto : null); ch.delata(nuevo.mira === s ? nuevo.delata : null)
      if (nuevo.mira === s && nuevo.asiente && !antes.asiente) ch.asiente()
      if (nuevo.hablan.includes(s) && !antes.hablan.includes(s)) ch.habla()
      this.abanicos[s].forEach((c, i) => { c.visible = i < nuevo.cuantas[s] })
    }
    this.misCartas.forEach((c, i) => { c.visible = i < nuevo.cuantas[0] })
    if (nuevo.hablan.includes(0) && !antes.hablan.includes(0)) this.yo?.habla()
    if (nuevo.mira !== null && antes.mira === null) { this.yaw = 0; this.encuadra() }
    if (nuevo.ganador !== null && antes.ganador === null) for (const s of RIVALES) if ((s % 2) === nuevo.ganador) this.jugadores[s].asiente()
    if (nuevo.tension !== antes.tension) this.lugar.atiende(nuevo.tension)
    // La sorpresa llega cuando la carta cae, no cuando sale de la mano.
    if (nuevo.brilla && nuevo.brilla !== antes.brilla) this.luego(() => { for (const s of RIVALES) this.jugadores[s].asiente(); this.lugar.celebra(.4) }, 900)
    if (nuevo.final && !antes.final) { const { winner, force } = nuevo.final; if (force) this.luego(() => { for (const s of RIVALES) this.vive(s, s % 2 === winner, force, nuevo.mano); this.yo?.reacciona(winner === 0 ? 'puno' : 'hombros', .9 + force * 1.3); this.lugar.celebra(force); if (winner === 0) this.lugar.gana() }, 700) }
    for (const { id, seat, que } of nuevo.expresan) if (seat && !antes.expresan.some((x) => x.id === id)) this.expresa(seat as Rival, que)
    if (nuevo.convites !== antes.convites) this.convites.pon(nuevo.convites.map((x) => ({ ...x, de: this.manos(x.from) })))
    const quedan = new Set(nuevo.ronda.map((p) => p.card))
    let k = 0
    for (const [id, j] of this.jugadas) if (!quedan.has(id)) { this.jugadas.delete(id); if (j.obj) this.recoge(j.obj, antes.ganador, k++) }
    for (const { seat, card } of nuevo.ronda) if (!this.jugadas.has(card)) void this.tira(seat, card)
  }

  /** Cada uno gana y pierde a su manera, y va cambiando de una mano a otra. */
  private vive(s: Rival, gana: boolean, fuerza: number, mano: number) {
    const modos = HUMOR[this.reparto[s - 1].humor][gana ? 'gana' : 'pierde']
    this.jugadores[s].reacciona(modos[(mano + s) % modos.length], .9 + fuerza * 1.3)
  }
  private expresa(s: Rival, que: ExpressionId) {
    const r = AL_EXPRESAR[que], ch = this.jugadores[s]
    if (r) ch.reacciona(r); else ch.asiente()
    if (r === 'mesa' && !this.quieto) this.luego(() => { this.temblor = .7 }, 260)
  }
  /** Sobre la mesa, a la altura de las manos de cada uno. */
  private manos(seat: Seat): T.Vector3 {
    if (!seat) return new T.Vector3(.4, .3, 5.2)
    const { x, z } = SITIO[seat as Rival]; return new T.Vector3(x * .72, .35, z * .72)
  }

  private luego(f: () => void, ms: number) { const id = setTimeout(f, ms); this.quita.push(() => clearTimeout(id)) }

  private async tira(seat: Seat, card: CardId) {
    const ficha: Ficha = { seat, n: this.jugadas.size, obj: null, posada: 0, fuerza: 1 }; this.jugadas.set(card, ficha)
    const propia = this.mano.get(card), c = propia ?? await this.baraja.carta(card)
    if (this.jugadas.get(card) !== ficha) { c.removeFromParent(); return }
    if (propia) { this.mano.delete(card); c.getObjectByName('marco')?.removeFromParent(); this.scene.attach(c) }
    else if (seat === 0) { c.position.set(0, 1.4, 6); c.scale.setScalar(.9); this.scene.add(c) }
    else {
      // Sale del abanico, con el dorso hacia ti.
      const o = this.abanicos[seat as Rival][Math.min(2, this.estado.cuantas[seat])]
      o.getWorldPosition(c.position); o.getWorldQuaternion(c.quaternion); c.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI)); c.scale.setScalar(o.getWorldScale(new T.Vector3()).x); this.scene.add(c)
    }
    c.traverse((o) => { o.layers.set(0); if (o.name === '') o.castShadow = o.receiveShadow = true }); posa(c, false); ficha.obj = c
    this.echadas.push({ f: ficha, c, t: 0, dura: seat ? 1.05 : .58, coge: seat ? .24 : 0, alto: seat ? 1.75 : 1.9, a: { p: c.position.clone(), q: c.quaternion.clone(), s: c.scale.x } })
  }
  private recoge(c: T.Group, ganador: 0 | 1 | null, k: number) {
    this.echadas = this.echadas.filter((v) => v.c !== c); posa(c, false)
    const z = ganador === 0 ? 7.6 : ganador === 1 ? -3.2 : 1.6
    this.recogidas.push({ c, t: -k * .05, a: { p: c.position.clone(), q: c.quaternion.clone(), s: c.scale.x }, b: new T.Vector3(ganador === 1 ? 2.2 : 0, .05 + k * .015, ganador === 1 ? -.6 : z), giro: (k - 1.5) * .12 })
  }

  /** Dónde descansa una carta echada: sobre el tapete o, si miras a alguien, en fila delante de él. */
  private sitio({ seat, n }: Ficha): Pose {
    const k = this.foco, m = T.MathUtils.lerp, [x, z, giro] = TAPETE[seat], s = SITIO[this.ultima], a = s.giro * .55, f = (FILA.indexOf(seat) - 1.5) * .57
    return {
      p: new T.Vector3(m(x, s.x + Math.sin(a) * DELANTE + Math.cos(a) * f, k), m(.03 + n * ALTO_CARTA * GRANDE, .24, k), m(z, s.z + Math.cos(a) * DELANTE - Math.sin(a) * f, k)),
      q: new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2 + .5 * k, a * k, giro * (1 - k), 'YXZ')), s: m(GRANDE, .54, k),
    }
  }

  /** Mueve las cartas en juego. La mano del rival persigue a su carta hasta que la suelta. */
  private mueveCartas(dt: number) {
    for (const s of RIVALES) this.jugadores[s].alcanza = null
    if (this.yo) this.yo.alcanza = null
    this.echadas = this.echadas.filter((v) => {
      v.t = this.quieto ? 1 : Math.min(1, v.t + dt / v.dura)
      const w = Math.max(0, (v.t - v.coge) / (1 - v.coge)), b = this.sitio(v.f), h = suave(0, .94, w), { c, a } = v
      const alto = Math.max(a.p.y, b.p.y) + v.alto * .5
      c.position.lerpVectors(a.p, b.p, h)
      // Sube despacio, se queda un instante en el aire y cae de golpe.
      c.position.y = w < .58 ? T.MathUtils.lerp(a.p.y, alto, 1 - (1 - w / .58) ** 2) : T.MathUtils.lerp(alto, b.p.y, ((w - .58) / .42) ** 2.4)
      c.quaternion.slerpQuaternions(a.q, b.q, suave(.12, .96, w)); c.scale.setScalar(T.MathUtils.lerp(a.s, b.s, h))
      if (v.f.seat && w < .93) { const o = SITIO[v.f.seat as Rival], atras = new T.Vector3(o.x - c.position.x, 0, o.z - c.position.z).normalize().multiplyScalar(.34 + h * .5); this.jugadores[v.f.seat as Rival].alcanza = c.position.clone().add(atras).setY(Math.max(.16, c.position.y + .10)) }
      // La tuya llega desde tu mano en pantalla: tu personaje solo alarga el brazo para plantarla.
      if (!v.f.seat && this.yo && w > .2) this.yo.alcanza = new T.Vector3(MIO.x - b.p.x, 0, MIO.z - b.p.z).normalize().multiplyScalar(.9).add(b.p).setY(Math.max(.2, Math.min(1.1, c.position.y)))
      if (v.t < 1) return true
      posa(v.c, true); v.f.posada = 0; v.f.fuerza = 1; this.golpe(b.p, v.f)
      return false
    })
    for (const f of this.jugadas.values()) {
      if (!f.obj || this.echadas.some((v) => v.c === f.obj)) continue
      const b = this.sitio(f), t = f.posada += dt, bote = this.quieto ? 0 : f.fuerza * Math.exp(-t * 9)
      f.obj.position.copy(b.p); f.obj.position.y += .10 * bote * Math.abs(Math.sin(t * 20)); f.obj.quaternion.copy(b.q).multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.sin(t * 26) * .05 * bote, Math.cos(t * 22) * .06 * bote, 0))); f.obj.scale.setScalar(b.s)
    }
    this.recogidas = this.recogidas.filter((v) => {
      v.t = this.quieto ? 1 : v.t + dt * 1.7; const w = T.MathUtils.clamp(v.t, 0, 1), { c, a } = v
      // Primero se juntan en un montón y después se las lleva quien gana.
      const junto = suave(0, .5, w), va = suave(.42, 1, w), centro = new T.Vector3(0, v.b.y + .06, 1.7)
      c.position.lerpVectors(a.p, centro, junto).lerp(v.b, va); c.position.y += Math.sin(junto * Math.PI) * .18
      c.quaternion.slerpQuaternions(a.q, new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, v.giro)), junto); c.scale.setScalar(T.MathUtils.lerp(a.s, .7, va))
      if (v.t < 1) return true
      c.removeFromParent(); return false
    })
    const p = this.polvo, m = p.material; if (m.opacity > 0) { m.opacity = Math.max(0, m.opacity - dt * 2.2); p.scale.multiplyScalar(1 + dt * 2.4) }
    this.temblor = Math.max(0, this.temblor - dt * 5)
  }
  /** La carta toca la mesa: levanta un poco de polvo y las demás dan un saltito. */
  private golpe(p: T.Vector3, quien: Ficha) {
    const id = [...this.jugadas].find(([, f]) => f === quien)?.[0], peso = id ? strength(id) / 14 : .5
    if (id) this.alGolpear(strength(id), quien.seat)
    if (this.quieto) return
    this.polvo.position.set(p.x, .025, p.z); this.polvo.scale.set(1.0 * GRANDE * .72, 1.35 * GRANDE * .72, 1); this.polvo.material.opacity = this.foco > .5 ? 0 : .34; this.temblor = .45 + peso * peso * 1.1
    for (const f of this.jugadas.values()) if (f !== quien) { f.posada = 0; f.fuerza = .2 + peso * .45 }
  }

  private mide() {
    const w = this.root.clientWidth, h = this.root.clientHeight, felt = this.root.querySelector('.felt')
    if (!w || !h || !felt) return
    const a = this.root.getBoundingClientRect(), f = felt.getBoundingClientRect()
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.dpr)); this.renderer.setSize(w, h, false)
    // El lienzo ocupa toda la pantalla, pero la mesa se centra en el hueco que dejan el marcador y tu mano (abajo o, en horizontal, a la derecha).
    const libre = Math.max(120, f.height), centro = f.top - a.top + f.height / 2, medio = f.left - a.left + f.width / 2
    this.camera.aspect = w / h; this.camera.fov = (2 * Math.atan((Math.tan(Math.PI / 12) * h) / libre) * 180) / Math.PI
    this.camera.setViewOffset(w, h, w / 2 - medio, h / 2 - centro, w, h); this.aspecto = f.width / libre; this.alBorde = a.bottom - f.bottom < 60; this.encuadra()
  }
  /** La cámara retrocede lo justo para que quepan los tres. */
  private encuadra() {
    const t = Math.tan(Math.PI / 12), a = this.aspecto, d = Math.max(4.4 / (t * a), 13.6)
    const dir = new T.Vector3(Math.sin(this.yaw), .64, Math.cos(this.yaw)).normalize()
    this.casa.t.set(0, .95, -.55); this.casa.p.copy(this.casa.t).addScaledVector(dir, d)
  }

  /** Giro de los ojos de `s` para mirar a otro asiento, a ti (la cámara) o a la mesa. */
  private mirada(s: Rival, a: 'mesa' | Seat): [number, number] {
    const o = SITIO[s], y = ALTO * o.s, p = a === 'mesa' ? [0, .1, 2.0] : a === 0 ? this.pose.p.toArray() : [SITIO[a as Rival].x, ALTO * SITIO[a as Rival].s, SITIO[a as Rival].z]
    const dx = p[0] - o.x, dz = p[2] - o.z
    return [T.MathUtils.clamp(Math.atan2(dx, dz) - o.giro, -1, 1), T.MathUtils.clamp(Math.atan2(y - p[1], Math.hypot(dx, dz)), -.2, .34)]
  }

  private actualiza(dt: number) {
    const { mira, miraA } = this.estado, ahora = performance.now(); let P = this.casa.p, L = this.casa.t
    if (mira) {
      const s = SITIO[mira as Rival], d = Math.max(this.alBorde ? 10.2 : 8.6, 2.15 / (Math.tan(Math.PI / 12) * this.aspecto)) * s.s / .85, h = new T.Vector3(s.x, (ALTO - .62) * s.s, s.z)
      P = h.clone().add(new T.Vector3(Math.sin(s.giro * .55) * d, d * .16, Math.cos(s.giro * .55) * d)); L = h.clone().add(new T.Vector3(0, this.alBorde ? -.75 : -.45, 0))
    }
    if (this.apertura > 0 && !mira) { this.apertura -= dt; P = APERTURA.p; L = APERTURA.t }
    const k = this.quieto ? 1 : 1 - Math.exp(-5.5 * dt); this.pose.p.lerp(P, k); this.pose.t.lerp(L, k); this.camera.position.copy(this.pose.p); if (this.temblor) this.camera.position.y += Math.sin(this.temblor * 14) * this.temblor * .022; this.camera.lookAt(this.pose.t); this.camera.updateMatrixWorld()
    for (const s of RIVALES) {
      // De quien no miras no se sabe qué hace: solo se le ve atento a la mesa.
      const v = this.mirada(s, mira === s && miraA !== null ? miraA : 'mesa'), ch = this.jugadores[s]
      ch.gaze = { x: v[0] + (mira === s ? 0 : Math.sin(ahora / 2600 + s * 2) * .12), y: v[1] }; ch.update(dt)
    }
    if (this.yo) {
      // Mira la mesa y, de reojo, a unos y a otros. Al acercarse a alguien se quita de delante.
      this.yo.root.visible = this.foco < .2
      this.yo.gaze = { x: this.apertura > 0 ? .1 : Math.sin(ahora / 2100) * .3, y: .06 }; this.yo.update(dt)
    }
    // El entorno sigue vivo, pero se calma cuando miras a alguien.
    this.calma += ((this.quieto ? 0 : mira ? .4 : 1) - this.calma) * Math.min(1, dt * 2); this.lugar.update(dt * this.calma)
    // Con mucho en juego la luz baja un poco y solo queda la mesa.
    this.penumbra += ((this.estado.tension >= 3 ? .24 : this.estado.tension === 2 ? .1 : 0) - this.penumbra) * Math.min(1, dt * 1.5); for (const [l, k] of this.luzBase) l.intensity = k * (1 - this.penumbra)
    const dm = this.pose.p.distanceTo(this.pose.t), fog = this.scene.fog as T.Fog; fog.near = dm + 2; fog.far = dm + (mira ? 26 : 38)
    this.colocaMano(ahora)
    // Al mirar a alguien, las cartas se ponen en fila delante de él: se siguen leyendo y no le tapan.
    if (mira) this.ultima = mira as Rival
    this.foco = this.quieto ? (mira ? 1 : 0) : this.foco + ((mira ? 1 : 0) - this.foco) * Math.min(1, dt * 7)
    this.mueveCartas(dt); this.convites.update(this.quieto ? 1 : dt)
    const g = this.estado.gana && this.jugadas.get(this.estado.gana)?.obj; this.marco.visible = !!g && !this.echadas.some((v) => v.c === g)
    if (g && this.marco.parent !== g) { g.add(this.marco); }
  }

  /** Tus cartas se dibujan justo donde están sus botones: el botón recibe el toque y el teclado. */
  private colocaMano(ahora: number) {
    const base = this.root.getBoundingClientRect(), vistas = new Set<CardId>(), z = 6, p = new T.Vector3()
    const botones = [...this.root.querySelectorAll<HTMLElement>('[data-card]')].map((el) => ({ id: el.dataset.card as CardId, toca: !(el as HTMLButtonElement).disabled, r: el.getBoundingClientRect() }))
    const punto = (x: number, y: number) => { p.set(((x - base.left) / base.width) * 2 - 1, 1 - ((y - base.top) / base.height) * 2, .5).applyMatrix4(this.camera.projectionMatrixInverse); return p.multiplyScalar(-z / p.z) }
    const mano = this.root.querySelector('.mine > .hand')?.getBoundingClientRect(), eje = mano ? mano.left + mano.width / 2 : base.left + base.width / 2
    for (const { id, toca, r } of botones) {
      vistas.add(id)
      if (!this.mano.has(id)) {
        this.mano.set(id, null)
        void this.baraja.carta(id).then((c) => { if (this.mano.has(id) && !this.mano.get(id)) { c.add(marcoDorado()); c.traverse((o) => { o.layers.set(1); o.castShadow = o.receiveShadow = false }); this.mano.set(id, c); this.camera.add(c) } })
      }
      const c = this.mano.get(id); if (!c || !r.width) continue
      const a = punto(r.left, r.top).x, b = punto(r.right, r.top).x, m = punto((r.left + r.right) / 2, (r.top + r.bottom) / 2)
      c.getObjectByName('marco')!.visible = toca
      // Algo echadas hacia atrás y abiertas en abanico: así se les ve el canto y la luz les corre por la cara.
      const lado = (r.left + r.right) / 2 - eje, vaiven = this.quieto ? 0 : Math.sin(ahora / 1400 + r.left)
      c.position.set(m.x, m.y + (b - a) * .05, -z); c.rotation.set(-.2 + vaiven * .02, -lado / base.width * .75 + vaiven * .03, vaiven * .006); c.scale.setScalar((b - a) * .92)
    }
    for (const [id, c] of this.mano) if (!vistas.has(id) && !this.jugadas.has(id) && !this.estado.ronda.some((x) => x.card === id)) { c?.removeFromParent(); this.mano.delete(id) }
  }

  /** Nombres, bocadillos y botones siguen a cada cabeza. */
  private rotula() {
    const felt = this.root.querySelector<HTMLElement>('.felt'); if (!felt) return
    const b = this.root.getBoundingClientRect(), f = felt.getBoundingClientRect(), v = new T.Vector3()
    const px = (x: number, y: number, z: number) => { v.set(x, y, z).project(this.camera); return [((v.x + 1) / 2) * b.width + b.left - f.left, ((1 - v.y) / 2) * b.height + b.top - f.top] }
    // Primero se mide todo y luego se escribe, para no recalcular la página varias veces.
    const asientos = [...felt.querySelectorAll<HTMLElement>('[data-seat]')].map((el) => ({ el, ancho: Math.max(0, ...[...el.querySelectorAll<HTMLElement>('.name, .caption')].map((n) => n.offsetWidth)) }))
    felt.style.setProperty('--ancho', `${f.width}px`)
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
      this.ajusta(ahora); this.actualiza(dt); this.rotula(); this.dibuja()
    }
    this.raf = requestAnimationFrame(loop)
  }
  destruye() { cancelAnimationFrame(this.raf); this.quita.forEach((f) => f()); this.renderer.dispose(); this.renderer.forceContextLoss() }
}
