import * as T from 'three'
import { cargaModelo, geometria, type Modelo } from './malla'
import { contornoGente, gente, softRamp } from './materiales'
import { prenda, type Prenda } from './prendas'

export type Persona = 'boina' | 'gorra' | 'calvo' | 'pelo' | 'pan' | 'mono' | 'melena' | 'rizos' | 'quinto' | 'quinta' | 'novia' | 'traje'
export type Tipo = Persona | 'oveja' | 'cabra' | 'cerdo' | 'gato' | 'ciguena'
type Gesto = 'quieto' | 'charla' | 'bebe' | 'sentado' | 'sentado-bebe' | 'trapo' | 'coge' | 'llena' | 'pasta' | 'baila' | 'toca' | 'acordeon' | 'zambomba' | 'pandereta' | 'varea' | 'pisa' | 'siega' | 'brinda' | 'saluda' | 'lanza' | 'vara' | 'ramo' | 'calienta' | 'remueve'
type Punto = readonly [number, number]
/** `ir` camina hasta un punto; `espera` se queda haciendo algo; `salta` reaparece fuera de la vista. */
export interface Paso { ir?: Punto; espera?: number; gesto?: Gesto; mira?: number; salta?: Punto }
/** `a` y `b`: ropa de arriba y de abajo. `piel` y `pelo` cambian los del modelo. `lleva`: lo que se pone o tiene en las manos. `chico`: niño. */
export interface Opciones { a?: string; b?: string; piel?: string; pelo?: string; escala?: number; suelo?: number; en?: Punto; mira?: number; plan?: Paso[]; gesto?: Gesto; paso?: number; cosa?: T.Object3D; lleva?: readonly Prenda[]; chico?: boolean }
interface Meta { piv: [number, number, number][]; piel?: string; pelo?: string }

let modelo: Modelo<Record<string, Meta>>
const formas = new Map<string, ReturnType<typeof geometria>>()
export async function cargaVecinos() { modelo = await cargaModelo<Record<string, Meta>>('vecinos') }

/** Huesos de una persona: 0 torso, 1-2 muslos, 3-4 brazos, 5 cabeza, 6-7 piernas, 8-9 antebrazos, 10-11 ojos, 12-13 párpados, 14-15 falda. */
const PADRE = [-1, -1, -1, 0, 0, 0, 1, 2, 3, 4, 5, 5, 5, 5, -1, 14]
const PADRE_ANIMAL = [-1, -1, -1, -1, -1, -1]

/** La malla se comparte; cada vecino solo tiene su color de piel, pelo y ropa. El formato lo escribe `scripts/modelos/vecinos.py`. */
function forma(tipo: Tipo, a: string, b: string, piel?: string, pelo?: string) {
  const X = modelo.piezas[tipo].X!
  let o = formas.get(tipo)
  if (!o) {
    o = geometria(modelo, tipo)
    const { n, color } = o, hueso = new Uint16Array(n * 4), peso = new Float32Array(n * 4), ao = new Float32Array(n), clase = new Float32Array(n)
    for (let i = 0; i < n; i++) { const w = X[i * 3 + 1] / 255; hueso[i * 4] = X[i * 3] & 15; hueso[i * 4 + 1] = X[i * 3] >> 4; peso[i * 4] = w; peso[i * 4 + 1] = 1 - w; ao[i] = color[i * 4 + 3] / 255; clase[i] = X[i * 3 + 2] & 3 }
    o.g.setAttribute('skinIndex', new T.BufferAttribute(hueso, 4)); o.g.setAttribute('skinWeight', new T.BufferAttribute(peso, 4)); o.g.setAttribute('ao', new T.BufferAttribute(ao, 1)); o.g.setAttribute('clase', new T.BufferAttribute(clase, 1)); formas.set(tipo, o)
  }
  const g = new T.BufferGeometry(), col = new Float32Array(o.n * 3), k = new T.Color(), meta = modelo.meta[tipo], srgb = (c: string) => { k.set(c).convertLinearToSRGB(); return [k.r, k.g, k.b] }
  const ta = srgb(a), tb = srgb(b), tp = srgb(piel ?? meta.piel ?? '#ffffff'), th = srgb(pelo ?? meta.pelo ?? '#ffffff'), uno = [.5, .5, .5]
  for (const n in o.g.attributes) g.setAttribute(n, o.g.attributes[n])
  g.setIndex(o.g.index)
  for (let i = 0; i < o.n; i++) {
    const x = X[i * 3 + 2], quien = x >> 2, t = quien === 1 ? ta : quien === 2 ? tb : quien === 3 ? ((x & 3) === 2 ? th : tp) : uno
    k.setRGB(Math.min(1, o.color[i * 4] / 127.5 * t[0]), Math.min(1, o.color[i * 4 + 1] / 127.5 * t[1]), Math.min(1, o.color[i * 4 + 2] / 127.5 * t[2]), T.SRGBColorSpace); col.set([k.r, k.g, k.b], i * 3)
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 3, 0), 5); return g
}
const MATS = { gente: gente(), tinta: contornoGente(.014) }
/** Vaso de vino, para quien bebe. */
const VASO = new T.LatheGeometry([[.001, 0], [.085, 0], [.115, .27], [.10, .27], [.075, .03]].map(([x, y]) => new T.Vector2(x, y)), 12), VINO = new T.CylinderGeometry(.10, .085, .16, 12)
const sombra = (() => { const g = new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), m = new T.MeshBasicMaterial({ color: 0x1a0f08, transparent: true, opacity: .26, depthWrite: false }); return () => new T.Mesh(g, m) })()
const suave = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))

/** Vecinos y animales del fondo: una sola malla por figura; las articulaciones giran en la tarjeta gráfica. */
export class Vecino {
  readonly obj = new T.Group()
  /** Deja lo que hace y mira hacia la mesa. */
  atento = false
  /** Segundos que le quedan de aplaudir. */
  fiesta = 0
  /** Franja que no pisa al pasear, para no tapar lo que se mira: `x`, su centro, y `r`, la mitad de su ancho. */
  evita: { x: number; r: number } | null = null
  private saludo = { queda: 0, x: 0, z: 0 }
  readonly tipo: Tipo
  private cuatro: boolean
  private cuerpo = new T.Group()
  private huesos: T.Bone[] = []
  private parpadea = Math.random() * 4
  private ojeada = { x: 0, y: 0, n: 0 }
  private plan?: Paso[]
  private gesto: Gesto
  private paso: number
  private cosa?: T.Object3D
  private fuelle?: T.Object3D
  private giro: number
  private frente: number
  private i = 0
  private f = Math.random() * 6
  private t = Math.random() * 20
  private v = 0
  private resta: number

  constructor(tipo: Tipo, { a = '#6b7d8f', b = '#7c3f35', piel, pelo, escala: talla = .95, suelo = 0, en = [0, 0], mira = 0, plan, gesto = 'quieto', paso = 1.15, cosa, lleva = [], chico: nino = false }: Opciones = {}) {
    this.tipo = tipo; this.cuatro = tipo === 'oveja' || tipo === 'cabra' || tipo === 'cerdo'
    const escala = talla * (nino ? .62 : 1), piv = modelo.meta[tipo].piv, padre = piv.length > 6 ? PADRE : PADRE_ANIMAL, g = forma(tipo, a, b, piel, pelo), raiz = new T.Group()
    this.huesos = piv.map(() => new T.Bone())
    piv.forEach((p, i) => { const q = padre[i], h = this.huesos[i]; if (q < 0) { h.position.set(...p); raiz.add(h) } else { h.position.set(p[0] - piv[q][0], p[1] - piv[q][1], p[2] - piv[q][2]); this.huesos[q].add(h) } })
    raiz.updateMatrixWorld(true); const esqueleto = new T.Skeleton(this.huesos); this.cuerpo.add(raiz)
    for (const m of [MATS.gente, MATS.tinta]) { const malla = new T.SkinnedMesh(g, m); malla.bind(esqueleto, new T.Matrix4()); malla.boundingSphere = g.boundingSphere!.clone(); this.cuerpo.add(malla) }
    if (nino) this.huesos[5].scale.setScalar(1.28)
    for (const p of lleva) { const { hueso, obj } = prenda(p); this.huesos[hueso].add(obj); if (p === 'acordeon') this.fuelle = obj }
    if ([gesto, ...(plan ?? []).map((p) => p.gesto)].some((g) => g?.endsWith('bebe') || g === 'brinda')) { const v = new T.Group(); v.add(new T.Mesh(VASO, new T.MeshToonMaterial({ color: 0xdfeae6, gradientMap: softRamp, transparent: true, opacity: .55, side: T.DoubleSide })), new T.Mesh(VINO, new T.MeshToonMaterial({ color: 0x7a1f2e, gradientMap: softRamp }))); v.children[1].position.y = .10; v.position.set(.13, -.90, -.04); v.rotation.x = Math.PI / 2; v.scale.setScalar(1.35); this.huesos[9].add(v) }
    const s = sombra(), chico = tipo === 'gato' || tipo === 'ciguena'; s.scale.set(chico ? .45 : .85, 1, this.cuatro ? 1.1 : chico ? .5 : .75); s.position.y = .02
    this.obj.add(this.cuerpo, s); this.obj.scale.setScalar(escala); this.obj.position.set(en[0], suelo, en[1]); this.obj.rotation.y = this.giro = this.frente = mira
    this.plan = plan; this.gesto = gesto; this.paso = paso; this.resta = plan?.[0]?.espera ?? 0
    if (cosa) { this.cosa = cosa; this.cuerpo.add(cosa) }
  }

  /** Se para, mira hacia un punto y saluda durante unos segundos. */
  saluda(x: number, z: number, segundos = 2.6) { this.saludo = { queda: segundos, x, z } }
  /** Quien pasea y está delante de lo que se mira sale por el lado más cercano, aprisa. Después sigue con lo suyo. */
  private get salida(): readonly [number, number] | null { const e = this.evita, { x, z } = this.obj.position; return e && this.plan && Math.abs(x - e.x) <= e.r ? [e.x + (x < e.x ? -1 : 1) * (e.r + .3), z] : null }
  private estorba(x: number, nx: number) { const e = this.evita; return !!e && Math.abs(x - e.x) > e.r && Math.abs(nx - e.x) <= e.r }
  get toca() { return this.gesto === 'toca' }
  private siguiente() { const plan = this.plan!; this.i = (this.i + 1) % plan.length; const s = plan[this.i]; this.resta = s.espera ?? 0; if (s.salta) { this.obj.position.x = s.salta[0]; this.obj.position.z = s.salta[1]; this.siguiente() } }
  update(dt: number) {
    this.t += dt; this.fiesta = Math.max(0, this.fiesta - dt); this.saludo.queda = Math.max(0, this.saludo.queda - dt); const persona = !this.cuatro && this.tipo !== 'gato' && this.tipo !== 'ciguena', mira = persona && (this.atento || this.fiesta > 0)
    const p = this.obj.position, salida = this.salida, s: Paso | undefined = salida ? { ir: [...salida] } : this.plan?.[this.i]; let g = this.gesto, quiere = 0
    const llamado = this.saludo.queda > 0
    if (llamado) { this.giro = Math.atan2(this.saludo.x - p.x, this.saludo.z - p.z); if (!g.startsWith('sentado')) g = this.cosa || g === 'toca' ? g : 'saluda' }
    else if (mira) { this.giro = Math.atan2(-p.x, 1 - p.z); if (!g.startsWith('sentado')) g = 'quieto' }
    else if (!this.plan) this.giro = this.frente
    if (mira || llamado) { /* se queda donde está */ }
    else if (s?.ir) { const dx = s.ir[0] - p.x, dz = s.ir[1] - p.z, d = Math.hypot(dx, dz); if (d < .12) this.siguiente(); else if (this.estorba(p.x, p.x + dx / d * .4)) { this.giro = Math.atan2(dx, dz); g = 'charla' } else { quiere = this.paso * (salida ? 3 : 1); const a = Math.atan2(dx, dz); this.giro = a; const k = Math.min(1, d / (this.v * dt + 1e-6)); p.x += dx / d * this.v * dt * Math.min(1, k); p.z += dz / d * this.v * dt * Math.min(1, k) } }
    else if (s) { g = s.gesto ?? 'quieto'; if (s.mira !== undefined) this.giro = s.mira; this.resta -= dt; if (this.resta < 0) this.siguiente() }
    this.v = suave(this.v, quiere, 4, dt); const o = this.obj; let da = (this.giro - o.rotation.y) % 6.2832; if (da > Math.PI) da -= 6.2832; if (da < -Math.PI) da += 6.2832; o.rotation.y += da * (1 - Math.exp(-3.5 * dt))
    this.f += this.v * dt * (this.cuatro ? 3.4 : 1.75); const w = Math.min(1.25, this.v / this.paso), h = this.huesos, t = this.t, k = 1 - Math.exp(-7 * dt), a = Math.sin(this.f), pon = (i: number, x: number, y = 0, z = 0) => { const r = h[i].rotation; r.x += (x - r.x) * k; r.y += (y - r.y) * k; r.z += (z - r.z) * k }
    const sienta = g.startsWith('sentado')
    if (g === 'baila' && !mira) o.rotation.y += Math.cos(t * 1.1) * dt * 1.5
    this.cuerpo.position.y = Math.abs(Math.cos(this.f)) * .05 * w - .04 * w + (sienta ? -.95 : g === 'baila' ? Math.abs(Math.sin(t * 4.4)) * .16 : g === 'pisa' ? Math.abs(Math.sin(t * 3.4)) * .07 : 0)
    if (this.tipo === 'gato') { pon(1, 0, Math.sin(t * 1.3) * .35); pon(5, Math.sin(t * .4) * .08, Math.sin(t * .33) * .7); return }
    if (this.tipo === 'ciguena') { const crota = Math.max(0, Math.sin(t * .35)) ** 6; pon(5, -crota * 1.5 + Math.sin(t * .5) * .1, Math.sin(t * .4) * .5); pon(1, -crota * Math.max(0, Math.sin(t * 26)) * .22); return }
    if (this.cuatro) { const pasta = g === 'pasta' && !this.fiesta; pon(1, a * .45 * w); pon(4, a * .45 * w); pon(2, -a * .45 * w); pon(3, -a * .45 * w); pon(5, pasta ? .85 + Math.sin(t * 5) * .05 : Math.sin(t * .8) * .08, pasta ? Math.sin(t * .5) * .3 : Math.sin(t * .5) * .35); return }
    this.persona(dt, g, w, a, sienta, pon)
  }

  /** Andar, charlar, beber... con codos y rodillas. Cada giro llega poco a poco a su sitio. */
  private persona(dt: number, g: Gesto, w: number, a: number, sienta: boolean, pon: (i: number, x: number, y?: number, z?: number) => void) {
    const t = this.t, h = this.huesos, falda = FALDAS.has(this.tipo), L = falda ? .30 : .50, c = Math.cos(this.f), respira = Math.sin(t * 1.6) * .012
    // La rodilla se dobla al llevar la pierna hacia delante.
    if (sienta) { pon(1, -1.36, .10); pon(2, -1.36, -.10); pon(6, 1.34); pon(7, 1.34); pon(14, -1.32); pon(15, 1.24) }
    else { pon(1, -a * L * w); pon(2, a * L * w); pon(6, (.10 + Math.max(0, c) * (falda ? .55 : .85)) * w); pon(7, (.10 + Math.max(0, -c) * (falda ? .55 : .85)) * w); pon(14, Math.sin(this.f * 2) * .03 * w, 0, a * .05 * w); pon(15, .10 * w) }
    // Bailar y pisar uva: una rodilla y luego la otra.
    if (!sienta && w < .3 && (g === 'baila' || g === 'pisa')) { const s = Math.sin(t * (g === 'baila' ? 4.4 : 3.4)), k = g === 'baila' ? .62 : .80, u = Math.max(0, s) * k, v = Math.max(0, -s) * k; pon(1, -u); pon(6, u * 1.5); pon(2, -v); pon(7, v * 1.5); pon(14, 0, 0, s * .10) }
    // Brazo y codo de cada lado: i el izquierdo, d el derecho, que es el que bebe.
    let i = a * .42 * w + respira, d = -a * .42 * w + respira, ci = -.16 - (.25 + a * .15) * w, cd = -.16 - (.25 - a * .15) * w, iz = .05, dz = -.05, iy = 0, dy = 0, cx = Math.sin(t * .7) * .04, cy = Math.sin(t * .37) * .30 * (1 - w * .6), cz = Math.sin(t * .29) * .03, tx = .03 * w + respira, ty = a * .07 * w
    const tz = Math.sin(t * .31) * .02 * (1 - w); let tz2 = 0
    if (sienta) { i = d = -.42; ci = cd = -1.05; iz = -.06; dz = .06; tx = .06 + respira }
    if (w < .3) {
      if (g === 'charla') {
        // Gesticula a ratos con una mano o con la otra y asiente.
        const u = Math.max(0, Math.sin(t * .8)), v = Math.max(0, Math.sin(t * .8 + 2.4)); i = -.15 - u * .55; ci = -.35 - u * 1.25 + Math.sin(t * 4.2) * .22 * u; iz = .06 + u * .12; iy = u * .3; d = -.15 - v * .5; cd = -.35 - v * 1.2 + Math.sin(t * 3.6) * .22 * v; dz = -.06 - v * .12; dy = -v * .3
        cx = Math.sin(t * 2.1) * .07 * (u + v); cz = Math.sin(t * .9) * .07; ty += Math.sin(t * .8) * .08
      }
      if (g === 'bebe' || g === 'sentado-bebe') { const b = Math.max(0, Math.sin(t * .55)) ** 3; d = -.42 - b * .62; cd = -1.20 - b * .98; dy = b * .35; dz = .04 + b * .10; cx = -b * .22; tx -= b * .05 }
      if (g === 'trapo') { i = -.70 + Math.sin(t * 3) * .12; ci = -.62 - Math.sin(t * 3) * .16; iz = Math.cos(t * 3) * .20; d = -.55; cd = -.75; cx = .26; tx = .14; ty = Math.cos(t * 3) * .06 }
      if (g === 'coge') { i = -2.45 + Math.sin(t * 1.4) * .16; ci = -.35 + Math.sin(t * 1.4) * .25; d = -2.2 + Math.sin(t * 1.4 + 1.8) * .2; cd = -.40 + Math.sin(t * 1.4 + 1.8) * .25; cx = -.38; cy *= .4; tx = -.06 }
      if (g === 'llena') { i = d = -.62 + Math.sin(t * .6) * .04; ci = cd = -.72; iz = -.06; dz = .06; cx = .36; cy = 0; tx = .18 }
      if (g === 'baila') { const s = Math.sin(t * 4.4) * .16; i = -2.35 + s; d = -2.35 - s; ci = cd = -.95; iz = .30; dz = -.30; cz = Math.sin(t * 2.2) * .12; cx = -.08; tx = -.04 }
      if (g === 'toca') { i = -.62; ci = -1.98; iy = -.42; d = -.50 - Math.max(0, Math.sin(t * 9)) * .12; cd = -.92 - Math.sin(t * 9) * .30; dy = .30; cx = .05 + Math.sin(t * 4.5) * .04; cy *= .2; tx = .02 }
      if (g === 'acordeon') { const s = Math.sin(t * 2.2); i = d = -.50; ci = cd = -1.35; iy = -.10 + s * .18; dy = .10 - s * .18; iz = .06 + s * .10; dz = -iz; cx = .10; cz = s * .08; tz2 = s * .05 }
      if (g === 'zambomba') { i = -.55; ci = -.95; iy = -.35; d = -.92 + Math.sin(t * 7) * .16; cd = -1.20 - Math.sin(t * 7) * .20; dy = .42; cx = .05; cz = Math.sin(t * 3.5) * .10 }
      if (g === 'pandereta') { const s = Math.max(0, Math.sin(t * 7)); i = -.95; ci = -1.15; iy = -.25; d = -.70; cd = -1.30 - s * .35; dy = .62 - s * .25; cz = Math.sin(t * 3.5) * .12 }
      if (g === 'varea') { const s = Math.sin(t * 2.9), q = s > 0 ? s : s * .4; i = -2.02 + q * .26; ci = -.62; iy = -.85; d = -2.15 + q * .26; cd = -.42 + q * .12; dz = -.05; cx = -.36; cy = 0; tx = -.08 + q * .10 }
      if (g === 'pisa') { i = d = -.28; ci = cd = -.95; iz = .34; dz = -.34; cx = .22; cy *= .6 }
      if (g === 'siega') { const s = Math.sin(t * 1.9); i = -.95; ci = -.35; iy = -.10; d = -.85 - s * .15; cd = -.45; dy = .55 * s + .1; cx = .05; cy = 0; tx = .80; ty = -s * .2 }
      if (g === 'brinda') { const b = Math.max(0, Math.sin(t * .9)) ** 2; d = -.55 - b * 1.25; cd = -1.20 + b * .65; cx = -b * .14; cy *= .5 }
      if (g === 'saluda') { const b = Math.sin(t * .6) > -.35 ? 1 : 0; d = -2.55 * b; cd = -.16 - .35 * b; dz = -.18 * b + Math.sin(t * 8) * .24 * b; cy *= .5 }
      if (g === 'lanza') { const u = (t * .55) % 1, b = u < .18 ? u / .18 : Math.max(0, 1 - (u - .18) / .5); d = -.55 - b * 1.7; cd = -1.25 + b * .9; i = -.40; ci = -1.20; iy = -.1; cx = -b * .16 }
      if (g === 'vara') { d = -.20; cd = -1.36; dz = -.10; cy *= .7 }
      if (g === 'ramo') { i = d = -.45 + respira; ci = cd = -1.22; iy = -.34; dy = .34; cx = .04; cy *= .5 }
      if (g === 'calienta') { i = d = -.62 + Math.sin(t * .9) * .05; ci = cd = -.78; iy = -.08 + Math.sin(t * 5) * .03; dy = -iy; cx = .14; tx = .08 }
      if (g === 'remueve') { i = -.20; ci = -.5; d = -.72; cd = -.55 + Math.sin(t * 1.7) * .10; dy = Math.cos(t * 1.7) * .16; cx = .24; tx = .16 }
    }
    if (this.fiesta > 0) { const p = Math.sin(t * 15) * .2; i = d = -.5; ci = cd = -1.75; iy = -.42 + p; dy = .42 - p; iz = dz = 0; cx = -.08; cy = 0; tx = 0; if (!sienta) this.cuerpo.position.y += Math.abs(Math.sin(t * 7)) * .07 }
    if (this.fuelle) this.fuelle.scale.x = 1 + Math.sin(t * 2.2) * .16
    if (this.cosa) { i = d = -.72; ci = cd = -.95; iz = -.10; dz = .10; iy = -.12; dy = .12; tx = -.05 }
    pon(0, tx, ty, tz + tz2); pon(3, i, iy, iz); pon(4, d, dy, dz); pon(8, ci); pon(9, cd); pon(5, cx - tx * .6, cy - ty * .5, cz)
    // Ojos: miradas sueltas y parpadeo.
    const o = this.ojeada; o.n -= dt; if (o.n < 0) { o.x = (Math.random() - .5) * .6; o.y = (Math.random() - .5) * .2; o.n = 1 + Math.random() * 3 }
    const mx = this.atento || this.fiesta > 0 ? 0 : o.x; for (const e of [10, 11]) pon(e, o.y, mx)
    this.parpadea -= dt; if (this.parpadea < 0) this.parpadea = 2 + Math.random() * 4
    const abre = this.parpadea < .14 ? .70 : this.fiesta > 0 ? -.45 : -.56; for (const e of [12, 13]) { const r = h[e].rotation; r.x += (abre - r.x) * (1 - Math.exp(-35 * dt)) }
  }
}
const FALDAS = new Set<Tipo>(['pan', 'mono', 'melena', 'rizos', 'novia'])
