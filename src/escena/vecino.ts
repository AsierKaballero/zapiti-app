import * as T from 'three'
import { cargaModelo, geometria, type Modelo } from './malla'
import { softRamp } from './materiales'

export type Tipo = 'boina' | 'pelo' | 'pan' | 'mono' | 'oveja' | 'cabra' | 'cerdo' | 'gato' | 'ciguena'
type Gesto = 'quieto' | 'charla' | 'bebe' | 'sentado' | 'sentado-bebe' | 'trapo' | 'coge' | 'llena' | 'pasta'
type Punto = readonly [number, number]
/** `ir` camina hasta un punto; `espera` se queda haciendo algo; `salta` reaparece fuera de la vista. */
export interface Paso { ir?: Punto; espera?: number; gesto?: Gesto; mira?: number; salta?: Punto }
export interface Opciones { a?: string; b?: string; escala?: number; suelo?: number; en?: Punto; mira?: number; plan?: Paso[]; gesto?: Gesto; paso?: number; cosa?: T.Object3D }
type Articulaciones = Record<string, [number, number, number][]>

let modelo: Modelo<Articulaciones>
const formas = new Map<string, ReturnType<typeof geometria>>()
export async function cargaVecinos() { modelo = await cargaModelo<Articulaciones>('vecinos') }

/** La malla se comparte; cada vecino solo tiene sus colores de ropa, que en el modelo van en magenta y cian. */
function forma(tipo: Tipo, a: string, b: string) {
  let o = formas.get(tipo)
  if (!o) {
    o = geometria(modelo, tipo)
    const limb = new Float32Array(o.n); for (let i = 0; i < o.n; i++) limb[i] = o.color[i * 4 + 3]
    o.g.setAttribute('limb', new T.BufferAttribute(limb, 1)); formas.set(tipo, o)
  }
  const g = new T.BufferGeometry(), col = new Float32Array(o.n * 3), k = new T.Color(), ta = new T.Color(a), tb = new T.Color(b)
  for (const n of ['position', 'normal', 'limb']) g.setAttribute(n, o.g.attributes[n])
  g.setIndex(o.g.index)
  for (let i = 0; i < o.n; i++) { const [r, v, z] = [o.color[i * 4], o.color[i * 4 + 1], o.color[i * 4 + 2]], q = r === 255 && v === 0 && z === 255 ? ta : r === 0 && v === 255 && z === 255 ? tb : k.setRGB(r / 255, v / 255, z / 255, T.SRGBColorSpace); col.set([q.r, q.g, q.b], i * 3) }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 3, 0), 5); return g
}
const HUESO = `attribute float limb; uniform vec3 uPiv[6]; uniform vec3 uRot[6];
vec3 gira(vec3 p,vec3 r){float s=sin(r.x),c=cos(r.x);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);s=sin(r.y);c=cos(r.y);p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);s=sin(r.z);c=cos(r.z);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);return p;}\n`
function articula<M extends T.Material>(m: M, piv: T.Vector3[], rot: T.Vector3[], tinta = ''): M {
  m.onBeforeCompile = (s) => { s.uniforms.uPiv = { value: piv }; s.uniforms.uRot = { value: rot }
    s.vertexShader = HUESO + s.vertexShader.replace('#include <beginnormal_vertex>', 'int li=int(limb+.5); vec3 objectNormal=gira(normal,uRot[li]);').replace('#include <begin_vertex>', `int lj=int(limb+.5); vec3 transformed=gira(position-uPiv[lj],uRot[lj])+uPiv[lj]; ${tinta ? `transformed+=gira(normalize(normal),uRot[lj])*${tinta};` : ''}`) }
  m.customProgramCacheKey = () => 'vecino' + (tinta || ''); return m
}
const sombra = (() => { const g = new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), m = new T.MeshBasicMaterial({ color: 0x1a0f08, transparent: true, opacity: .26, depthWrite: false }); return () => new T.Mesh(g, m) })()
const suave = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))

/** Vecinos y animales del fondo: una sola malla por figura; las articulaciones giran en la tarjeta gráfica. */
export class Vecino {
  readonly obj = new T.Group()
  /** Deja lo que hace y mira hacia la mesa. */
  atento = false
  /** Segundos que le quedan de aplaudir. */
  fiesta = 0
  private tipo: Tipo
  private cuatro: boolean
  private cuerpo = new T.Group()
  private rot = Array.from({ length: 6 }, () => new T.Vector3())
  private plan?: Paso[]
  private gesto: Gesto
  private paso: number
  private cosa?: T.Object3D
  private giro: number
  private frente: number
  private i = 0
  private f = Math.random() * 6
  private t = Math.random() * 20
  private v = 0
  private resta: number

  constructor(tipo: Tipo, { a = '#6b7d8f', b = '#7c3f35', escala = .95, suelo = 0, en = [0, 0], mira = 0, plan, gesto = 'quieto', paso = 1.15, cosa }: Opciones = {}) {
    this.tipo = tipo; this.cuatro = tipo === 'oveja' || tipo === 'cabra' || tipo === 'cerdo'
    const piv = modelo.meta[tipo].map((p) => new T.Vector3(...p)), g = forma(tipo, a, b)
    this.cuerpo.add(new T.Mesh(g, articula(new T.MeshToonMaterial({ vertexColors: true, gradientMap: softRamp }), piv, this.rot)))
    this.cuerpo.add(new T.Mesh(g, articula(new T.MeshBasicMaterial({ color: 0x3a2418, side: T.BackSide }), piv, this.rot, '.022')))
    const s = sombra(), chico = tipo === 'gato' || tipo === 'ciguena'; s.scale.set(chico ? .45 : .85, 1, this.cuatro ? 1.1 : chico ? .5 : .75); s.position.y = .02
    this.obj.add(this.cuerpo, s); this.obj.scale.setScalar(escala); this.obj.position.set(en[0], suelo, en[1]); this.obj.rotation.y = this.giro = this.frente = mira
    this.plan = plan; this.gesto = gesto; this.paso = paso; this.resta = plan?.[0]?.espera ?? 0
    if (cosa) { this.cosa = cosa; this.cuerpo.add(cosa) }
  }

  private siguiente() { const plan = this.plan!; this.i = (this.i + 1) % plan.length; const s = plan[this.i]; this.resta = s.espera ?? 0; if (s.salta) { this.obj.position.x = s.salta[0]; this.obj.position.z = s.salta[1]; this.siguiente() } }
  update(dt: number) {
    this.t += dt; this.fiesta = Math.max(0, this.fiesta - dt); const persona = !this.cuatro && this.tipo !== 'gato' && this.tipo !== 'ciguena', mira = persona && (this.atento || this.fiesta > 0)
    const p = this.obj.position, s = this.plan?.[this.i]; let g = this.gesto, quiere = 0
    if (mira) { this.giro = Math.atan2(-p.x, 1 - p.z); if (!g.startsWith('sentado')) g = 'quieto' }
    else if (!this.plan) this.giro = this.frente
    if (mira) { /* se queda donde está */ }
    else if (s?.ir) { const dx = s.ir[0] - p.x, dz = s.ir[1] - p.z, d = Math.hypot(dx, dz); if (d < .12) this.siguiente(); else { quiere = this.paso; const a = Math.atan2(dx, dz); this.giro = a; const k = Math.min(1, d / (this.v * dt + 1e-6)); p.x += dx / d * this.v * dt * Math.min(1, k); p.z += dz / d * this.v * dt * Math.min(1, k) } }
    else if (s) { g = s.gesto ?? 'quieto'; if (s.mira !== undefined) this.giro = s.mira; this.resta -= dt; if (this.resta < 0) this.siguiente() }
    this.v = suave(this.v, quiere, 4, dt); const o = this.obj; let da = (this.giro - o.rotation.y) % 6.2832; if (da > Math.PI) da -= 6.2832; if (da < -Math.PI) da += 6.2832; o.rotation.y += da * (1 - Math.exp(-3.5 * dt))
    this.f += this.v * dt * (this.cuatro ? 3.4 : 2.1); const w = Math.min(1, this.v / this.paso), r = this.rot, t = this.t, k = 1 - Math.exp(-7 * dt), a = Math.sin(this.f), pon = (i: number, x: number, y = 0, z = 0) => { r[i].x += (x - r[i].x) * k; r[i].y += (y - r[i].y) * k; r[i].z += (z - r[i].z) * k }
    this.cuerpo.position.y = Math.abs(Math.cos(this.f)) * .06 * w + (g === 'sentado' || g === 'sentado-bebe' ? -.95 : 0); this.cuerpo.scale.y = 1 + Math.sin(t * 1.6) * .004
    if (this.tipo === 'gato') { pon(1, 0, Math.sin(t * 1.3) * .35); pon(5, Math.sin(t * .4) * .08, Math.sin(t * .33) * .7); return }
    if (this.tipo === 'ciguena') { const crota = Math.max(0, Math.sin(t * .35)) ** 6; pon(5, -crota * 1.5 + Math.sin(t * .5) * .1, Math.sin(t * .4) * .5); pon(1, -crota * Math.max(0, Math.sin(t * 26)) * .22); return }
    if (this.cuatro) { const pasta = g === 'pasta' && !this.fiesta; pon(1, a * .45 * w); pon(4, a * .45 * w); pon(2, -a * .45 * w); pon(3, -a * .45 * w); pon(5, pasta ? .85 + Math.sin(t * 5) * .05 : Math.sin(t * .8) * .08, pasta ? Math.sin(t * .5) * .3 : Math.sin(t * .5) * .35); return }
    const falda = this.tipo === 'pan' || this.tipo === 'mono', L = falda ? .24 : .52; pon(1, -a * L * w); pon(2, a * L * w); let i = a * .42 * w, d = -a * .42 * w, iz = .06, dz = -.06, cx = Math.sin(t * .7) * .04, cy = Math.sin(t * .37) * .28 * (1 - w * .6)
    if (g === 'sentado' || g === 'sentado-bebe') { pon(1, -1.45); pon(2, -1.45); i = d = -.75 + Math.sin(t * .8) * .05 }
    if (!w || w < .3) {
      if (g === 'charla') { i = -.65 + Math.sin(t * 2.3) * .28; d = -.35 + Math.sin(t * 1.7 + 1) * .2; cx = Math.sin(t * 2.1) * .07 }
      if (g === 'bebe' || g === 'sentado-bebe') { const b = Math.max(0, Math.sin(t * .55)) ** 3; d = -.55 - b * 1.55; dz = b * .42; cx = -b * .20 }
      if (g === 'trapo') { i = -.95 + Math.sin(t * 3) * .10; d = -.95; iz = .1 + Math.cos(t * 3) * .22; cx = .22 }
      if (g === 'coge') { i = -2.55 + Math.sin(t * 1.4) * .16; d = -2.35 + Math.sin(t * 1.4 + 1.8) * .2; cx = -.32 }
      if (g === 'llena') { i = d = -.95 + Math.sin(t * .6) * .04; cx = .35; cy = 0 }
    }
    if (this.fiesta > 0) { const c = Math.sin(t * 15) * .16; i = d = -1.75 + Math.sin(t * 3) * .1; iz = -.16 + c; dz = .16 - c; cx = -.08; cy = 0; if (!g.startsWith('sentado')) this.cuerpo.position.y += Math.abs(Math.sin(t * 7)) * .07 }
    if (this.cosa) { i = d = -1.05; iz = -.12; dz = .12 }
    pon(3, i, 0, iz); pon(4, d, 0, dz); pon(5, cx, cy)
  }
}
