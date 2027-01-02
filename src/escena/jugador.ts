import * as T from 'three'
import type { TellId } from '../content/styles'
import type { GestureId } from '../engine'
import { outfitKey, type Outfit } from '../content/wardrobe'
import { viste } from './atuendo'
import { Brazo, type Agarre, type Postura, type Trio } from './brazo'
import type { Traits } from '../profile/traits'
import { cargaModelo, conColor, junta } from './malla'
import { softRamp, textura, type Materiales } from './materiales'
import { complexion, PELO, retoca, type Mirada } from './rasgos'
import { MOVIMIENTO, type Movimiento, type Reaccion } from './reacciones'

interface Meta { eye: [number, number, number, number]; mouth: [number, number, number]; skin: string; iris: readonly [string, string]; tocado: 'straw' | 'scarf' | null; hombro: [number, number, number]; /** Solo si se le han cambiado los ojos. */ mirada?: Mirada }

const HAIR = [...PELO, 'browL', 'browR']
const MOUTH: Partial<Record<GestureId, string>> = { beso: 'mKiss', lengua: 'mTongue', guino: 'mGrin' }
/** Altura de la cadera: de ahí para arriba se inclina el cuerpo. */
const CADERA = -3.9, CUELLO = -1.25
/** Posturas de los brazos: dónde va la muñeca, hacia dónde apuntan los dedos y la palma, y hacia dónde cae el codo. */
const ABANICO: Postura = { en: [-.42, -2.24, 1.36], punta: [.12, 1, .1], palma: [0, 0, -1], codo: [-1, -.35, -.1], agarre: 'puno' }
const MESA: Postura = { en: [.66, -2.27, 1.10], punta: [-.55, -.06, 1], palma: [0, -1, 0], codo: [1, -.1, -.2], agarre: 'plana' }
const GESTO: Omit<Postura, 'agarre'> = { en: [1.02, -1.42, .95], punta: [.10, 1, .12], palma: [.17, 0, -1], codo: [.9, -1, .1] }
const REPOSO: Postura = { en: [1.22, -4.0, .2], punta: [0, -1, 0], palma: [-1, 0, 0], codo: [.6, 0, -1], agarre: 'plana' }
/** Gestos que delatan: a dónde va la mano libre y cuánto se mueve. Nunca con un solo dedo, para no parecer señas. */
const DELATA: Record<TellId, Postura & { va: Trio; ritmo: number }> = {
  panuelo: { en: [.98, -.62, .62], punta: [-.45, 1, -.05], palma: [-1, -.4, -.2], codo: [1, -.6, .1], agarre: 'plana', va: [.03, .07, 0], ritmo: 5 },
  mono: { en: [.95, -.45, .1], punta: [-.55, 1, -.35], palma: [-1, -.5, -.1], codo: [1, -.2, .1], agarre: 'plana', va: [.03, .06, 0], ritmo: 5 },
  nuca: { en: [1.02, -1.02, .02], punta: [-.65, .9, -.4], palma: [-.7, -.4, .3], codo: [1, -.1, .2], agarre: 'plana', va: [0, .07, 0], ritmo: 11 },
  frente: { en: [.92, -.52, 1.0], punta: [-1, .55, 0], palma: [0, .2, -1], codo: [1, -.7, .1], agarre: 'plana', va: [.16, 0, 0], ritmo: 3.5 },
  ala: { en: [1.08, -.42, .72], punta: [-.35, 1, .1], palma: [-1, 0, -.35], codo: [1, -.6, .1], agarre: 'plana', va: [.05, .05, .03], ritmo: 4 },
  gafas: { en: [.95, -.86, .95], punta: [-.45, 1, -.05], palma: [-1, 0, -.5], codo: [1, -.8, .1], agarre: 'plana', va: [0, .06, 0], ritmo: 6 },
  bigote: { en: [.74, -1.22, 1.18], punta: [-.75, .8, -.1], palma: [-.4, .1, -1], codo: [1, -.8, .1], agarre: 'plana', va: [.09, .02, 0], ritmo: 5 },
  barba: { en: [.66, -1.62, 1.10], punta: [-.55, 1, -.1], palma: [-.3, .3, -1], codo: [1, -.8, .1], agarre: 'plana', va: [.03, .07, 0], ritmo: 9 },
  trenza: { en: [.98, -1.86, 1.12], punta: [-.5, 1, -.1], palma: [-.8, .1, -.6], codo: [1, -.8, 0], agarre: 'plana', va: [0, .16, 0], ritmo: 4 },
  cuenta: { en: [.92, -1.62, 1.22], punta: [-.25, 1, .15], palma: [-.5, 0, -1], codo: [.9, -1, .1], agarre: 'plana', va: [.03, .11, .04], ritmo: 9 },
  tierra: { en: [.64, -1.92, 1.34], punta: [-.8, .5, .35], palma: [0, -.3, -1], codo: [1, -.7, 0], agarre: 'plana', va: [.17, .07, 0], ritmo: 14 },
  cabeza: { ...MESA, va: [0, 0, 0], ritmo: 1 },
  abeja: { en: [1.22, -.95, .95], punta: [-.1, 1, .2], palma: [-1, 0, -.2], codo: [1, -.8, 0], agarre: 'plana', va: [.24, .05, 0], ritmo: 11 },
  dedos: { ...MESA, va: [0, .07, 0], ritmo: 24 },
  nudillos: { ...MESA, punta: [-.4, -.5, 1], agarre: 'puno', va: [0, .22, 0], ritmo: 13 },
  cartas: { ...MESA, va: [0, 0, 0], ritmo: 1 },
}
function abeja() {
  const g = new T.Group(), m = (c: number, o = 1) => new T.MeshToonMaterial({ color: c, gradientMap: softRamp, transparent: o < 1, opacity: o }), bola = new T.SphereGeometry(1, 12, 8)
  const cuerpo = new T.Mesh(bola, m(0xf0b62a)), raya = new T.Mesh(new T.TorusGeometry(.082, .022, 6, 16), m(0x2a1710)), ala = m(0xffffff, .75)
  cuerpo.scale.set(.09, .09, .14); g.add(cuerpo, raya)
  for (const s of [1, -1]) { const a = new T.Group(), h = new T.Mesh(bola, ala); h.scale.set(.10, .012, .06); h.position.x = s * .10; a.position.y = .08; a.add(h); g.add(a) }
  const cabeza = new T.Mesh(bola, m(0x2a1710)); cabeza.scale.setScalar(.06); cabeza.position.z = .15; g.add(cabeza); return g
}
function espejo(g: T.BufferGeometry) {
  const m = g.clone(); m.scale(-1, 1, 1)
  const i = m.index!; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a) }
  return m
}
const ease = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))

function ojo(iris: readonly [string, string]) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256
  const x = c.getContext('2d')!, cx = 128, cy = 128, R = 49
  const disc = (r: number, f: string | CanvasGradient) => { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill() }
  x.fillStyle = '#fbf6ee'; x.fillRect(0, 0, 512, 256); disc(R + 4, '#1d120c')
  const g = x.createRadialGradient(cx, cy + 14, 8, cx, cy, R); g.addColorStop(0, iris[1]); g.addColorStop(1, iris[0]); disc(R, g)
  x.strokeStyle = 'rgba(255,220,170,.22)'
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; x.beginPath(); x.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24); x.lineTo(cx + Math.cos(a) * (R - 5), cy + Math.sin(a) * (R - 5)); x.stroke() }
  disc(R * .52, '#100a07')
  x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(cx + 17, cy - 19, 11, 0, 7); x.fill()
  x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(cx - 16, cy + 20, 6, 0, 7); x.fill()
  return textura(c)
}

/** Pestañas largas en el borde del párpado, más hacia fuera. */
function pestanasDe(er: number, lado: number, largo: number) {
  const v: number[] = [], R = er * 1.07
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (.14 + i * .088), f = lado > 0 ? 1 - i / 8 : i / 8, l = er * largo * (.16 + .34 * f), x = Math.cos(a), z = Math.sin(a), g = .045, p = (b: number, r: number, y: number) => v.push(Math.cos(b) * r, y, Math.sin(b) * r)
    const punta = [x * (R + l) + lado * f * l * .5, l * .75, z * (R + l * .8)] as const
    for (const [b, c] of [[a - g, a + g], [a + g, a - g]]) { p(b, R, .008); p(c, R, .008); v.push(...punta) }
  }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(v, 3)); return m
}

/** Jugador en 3D: parpadea, respira, mira y hace señas. */
export class Jugador {
  readonly root = new T.Group()
  readonly id: string
  /** Hacia dónde mira, en radianes respecto a su frente. */
  gaze = { x: 0, y: 0 }
  private head = new T.Group()
  private body = new T.Group()
  private face = new T.Group()
  private mouths: Record<string, T.Mesh> = {}
  /** Del asiento para arriba: se inclina sobre la mesa sin mover las piernas. */
  readonly busto = new T.Group()
  /** 1: la mano que hace señas y juega. -1: la que sujeta las cartas. */
  private brazos!: Record<1 | -1, Brazo>
  /** Punto que persigue la mano libre mientras juega una carta, en coordenadas del mundo. */
  alcanza: T.Vector3 | null = null
  /** Con los brazos caídos, para las fotos. */
  private reposo = false
  /** De pie, con las manos vacías: los brazos cuelgan salvo cuando hace algo. */
  private suelto = false
  /** Tiene piernas de pie. */
  private entero = false
  private inclina = 0
  /** A la colmenera siempre la ronda una abeja. */
  private abeja?: T.Group
  /** Cuánto levanta la cara, para que se le vea desde arriba. */
  alza = 0
  private piernas!: T.Mesh
  private brows: T.Mesh[] = []
  private mirada: Mirada
  private eyes: { spin: T.Group; lid: T.Group; low: T.Mesh; open: number; x: number; y: number }[]
  private gesture: GestureId | null = null
  private t = Math.random() * 20
  private blink = 1 + Math.random() * 3
  private brow = 0
  private mouthOn = 'mNeutral'
  private mouthK = 1
  private sac = { x: 0, y: 0, n: 0 }
  private nod = 0
  private voz = 0
  private tell: TellId | null = null
  /** Lo que está haciendo y los segundos que le quedan. */
  private mueve: Movimiento | null = null
  private queda = 0

  /** `ropa`: lo que se pone; lo que no diga, es lo suyo. `rasgos`: lo que se le cambia a la persona. `entero`: con las piernas de pie, para verlo de cuerpo entero. */
  static async crea(id: string, mats: Materiales, { url, ropa = {}, rasgos = null, entero = false }: { url?: string; ropa?: Outfit; rasgos?: Traits | null; entero?: boolean } = {}) {
    const suyo = await cargaModelo<Meta>(`jugador-${id}`, url)
    const cuerpo = rasgos ? await retoca(id, suyo, rasgos) : suyo
    const vestido = entero || outfitKey(ropa) ? await viste(id, cuerpo, ropa, entero) : cuerpo, j = new Jugador(id, rasgos ? complexion(id, vestido, rasgos) : vestido, mats)
    j.entero = entero; if (entero) j.suelto = true; return j
  }

  private constructor(id: string, modelo: Awaited<ReturnType<typeof cargaModelo<Meta>>>, mats: Materiales) {
    this.id = id
    const { meta } = modelo, [ex, ey, ez, er] = meta.eye, NECK = CUELLO
    const pieza = (nombre: string) => {
      const g = conColor(modelo, nombre); return { g, n: g.attributes.position.count }
    }
    this.head.position.set(0, NECK, -.1); this.busto.position.y = CADERA; const torso = new T.Group(); torso.position.y = -CADERA; torso.add(this.body, this.head); this.busto.add(torso); this.root.add(this.busto); this.face.position.set(0, -NECK, .1); this.head.add(this.face)
    const nombres = Object.keys(modelo.piezas), ropa = nombres.filter((n) => n.startsWith('cloth')).map((n) => pieza(n).g)
    const monta = (g: T.BufferGeometry, material: T.Material, menor: boolean, tinta = true) => {
      const mesh = new T.Mesh(g, material); mesh.castShadow = tinta && !menor; mesh.receiveShadow = true
      if (tinta) mesh.add(new T.Mesh(g, menor ? mats.inkThin : mats.ink))
      return mesh
    }
    this.body.add(monta(junta(ropa), mats.cloth, false))
    this.root.add(this.piernas = monta(pieza('legs').g, mats.cloth, false))
    this.brazos = {} as Record<1 | -1, Brazo>
    const manos = nombres.filter((n) => n.startsWith('h_'))
    for (const lado of [1, -1] as const) {
      const p = (n: string, m: T.Material) => { const g = pieza(n).g; const o = monta(lado === 1 ? g : espejo(g), m, false); (o.children[0] as T.Mesh).material = mats.inkThin; return o }
      const mias = manos.filter((n) => lado === 1 || n === 'h_puno' || n === 'h_plana')
      const b = this.brazos[lado] = new Brazo(lado, new T.Vector3(...meta.hombro), p('arm_u', mats.cloth), p('arm_f', mats.cloth), Object.fromEntries(mias.map((n) => [n.slice(2), p(n, mats.skin)])) as Partial<Record<Agarre, T.Mesh>>)
      torso.add(b.root)
    }
    for (const nombre of nombres.filter((n) => !/^(cloth|legs|arm_|h_)/.test(n))) {
      const { g, n } = pieza(nombre), menor = n < 700
      if (/^m[A-Z]/.test(nombre)) {
        g.translate(-meta.mouth[0], -meta.mouth[1], -meta.mouth[2])
        const mesh = monta(g, mats.mouth, menor, false); mesh.position.fromArray(meta.mouth); mesh.visible = false; this.mouths[nombre] = mesh; this.face.add(mesh)
      } else {
        const ceja = nombre.startsWith('brow'), plana = ceja || nombre === 'glasses' || nombre === 'marcas'
        const mesh = monta(g, nombre === 'glasses' ? mats.mouth : HAIR.includes(nombre) ? mats.hair : nombre === 'skin' || nombre === 'marcas' ? mats.skin : nombre === 'hat0' ? mats[meta.tocado ?? 'cloth'] : mats.cloth, menor, !plana)
        mesh.name = nombre; if (ceja) this.brows.push(mesh)
        this.face.add(mesh)
      }
    }
    const eyeMat = new T.MeshStandardMaterial({ map: ojo(meta.iris), roughness: .12 })
    const lidMat = new T.MeshToonMaterial({ color: new T.Color(meta.skin).multiply(new T.Color('#eed3c4')), gradientMap: softRamp, side: T.DoubleSide })
    const lash = new T.MeshBasicMaterial({ color: 0x24140d }), seg = 28
    const { inclina, pestanas } = this.mirada = meta.mirada ?? { abre: 1, sube: 0, inclina: 0, pestanas: 0 }
    this.eyes = [1, -1].map((s) => {
      const e = new T.Group(); e.position.set(s * ex, ey, ez); this.face.add(e)
      const spin = new T.Group(); spin.add(new T.Mesh(new T.SphereGeometry(er, 28, 20), eyeMat)); e.add(spin)
      // Los párpados giran juntos para inclinar el ojo sin torcer el iris.
      const parpados = new T.Group(); parpados.rotation.z = s * inclina; e.add(parpados)
      const lid = new T.Group(); lid.add(new T.Mesh(new T.SphereGeometry(er * 1.07, seg, seg / 2, 0, Math.PI * 2, 0, Math.PI / 2), lidMat))
      const edge = new T.Mesh(new T.TorusGeometry(er * 1.075, er * .075, 6, 36, Math.PI), lash); edge.rotation.x = Math.PI / 2; lid.add(edge); if (pestanas) lid.add(new T.Mesh(pestanasDe(er, s, pestanas), lash))
      const low = new T.Mesh(new T.SphereGeometry(er * 1.05, seg, seg / 2, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat); low.rotation.x = .78 - this.mirada.sube
      parpados.add(lid, low); return { spin, lid, low, open: 1, x: 0, y: 0 }
    })
    this.mouths.mNeutral.visible = true
    if (id === 'casilda') this.root.add(this.abeja = abeja())
  }

  gesto(g: GestureId | null) { this.gesture = g }
  /** Asiente, como quien aprueba una jugada. */
  asiente() { this.nod = 1 }
  /** Deja la postura ya hecha, para una foto. */
  posa() { this.reposo = true; this.t = 0; this.blink = 99; for (let i = 0; i < 90; i++) { this.sac = { x: 0, y: 0, n: 9 }; this.update(.04) } }
  /** Está de pie, sin cartas: atiende un puesto o se prueba ropa. */
  dePie() { if (!this.entero) this.sinPiernas(); this.suelto = true }
  /** Las piernas van sentadas: en un plano corto, las rodillas asoman por abajo. */
  sinPiernas() { this.piernas.visible = false }
  conPiernas() { this.piernas.visible = true }
  /** Lo deja en un maniquí de madera, sin cara ni pelo, para enseñar la ropa. */
  maniqui(mats: Materiales) {
    const madera = [.62, .40, .22] as const
    this.sinPiernas(); this.gesto('ojos'); this.posa()
    for (const m of [...this.brows, ...Object.values(this.mouths), ...this.eyes.flatMap((o) => [o.spin, o.lid.children[1]])]) m.visible = false
    this.root.traverse((o) => {
      const m = o as T.Mesh
      if (m.material === mats.hair) m.visible = false
      if (m.material === mats.skin) { const c = m.geometry.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, ...madera); c.needsUpdate = true }
    })
    for (const o of this.eyes) ((o.low as T.Mesh).material as T.MeshToonMaterial).color.setRGB(...madera)
  }
  /** Deja solo la ropa del torso, como si colgara de una percha. */
  percha(mats: Materiales) { this.sinPiernas(); this.posa(); this.head.visible = false; this.root.traverse((o) => { if ((o as T.Mesh).material === mats.skin) o.visible = false }) }
  /** Vuelve a parpadear después de posar. */
  parpadea() { this.blink = 1.5 }
  /** Libera la memoria de la gráfica. Los materiales son de quien lo creó, menos los de los ojos. */
  suelta() { this.root.traverse((o) => { if (o instanceof T.Mesh) o.geometry.dispose() }); for (const e of this.eyes) { const m = (e.spin.children[0] as T.Mesh).material as T.MeshStandardMaterial; m.map?.dispose(); m.dispose() } }
  /** Su gesto delator, o `null` cuando se contiene. */
  delata(tell: TellId | null) { this.tell = tell }
  /** Hace un movimiento durante unos segundos; sin ellos, lo que suela durar. */
  reacciona(r: Reaccion, segundos = MOVIMIENTO[r].dura) { this.mueve = MOVIMIENTO[r]; this.queda = segundos }
  habla(segundos = .8) { this.voz = segundos }

  update(dt: number) {
    const t = this.t += dt, g = this.gesture, id = this.id.length, k = 11
    this.body.scale.set(1 + Math.sin(t * 1.7) * .005, 1 + Math.sin(t * 1.7) * .008, 1 + Math.sin(t * 1.7) * .014)
    this.sac.n -= dt; if (this.sac.n < 0) { this.sac = { x: (Math.random() - .5) * .3, y: (Math.random() - .5) * .16, n: .8 + Math.random() * 2.2 } }
    const calm = g ? .15 : 1, gx = this.gaze.x + this.sac.x * calm, gy = this.gaze.y + this.sac.y * calm
    this.nod = Math.max(0, this.nod - dt * .9); this.queda = Math.max(0, this.queda - dt)
    // Una seña o una carta mandan sobre lo demás.
    const m = this.queda > 0 && !g ? this.mueve : null, [cx, cy, cz] = m?.cabeza ?? [0, 0, 0], bota = m?.bota ? Math.abs(Math.sin(t * m.ritmo * .5)) * m.bota : 0
    const mira = this.tell === 'cartas' && !g ? .5 : 0, niega = m?.niega ? Math.sin(t * 9) * m.niega : 0
    const ladea = this.tell === 'cabeza' && !g ? Math.sign(Math.sin(t * 3.4)) * .26 : 0
    const tilt = ladea ? ladea : g === 'guino' ? -.13 : g === 'beso' ? .07 : 0, up = g === 'cejas' ? -.07 : g === 'lengua' ? .06 : g === 'ojos' ? .10 : 0
    const r = this.head.rotation
    r.y = ease(r.y, gx * .45 + Math.sin(t * .6 + id) * .03 + niega + cy, niega ? 12 : 5, dt); r.x = ease(r.x, gy * .3 - this.alza + up + mira * .5 + cx + Math.sin(t * .9) * .015 + Math.sin(this.nod * 18) * .10 * this.nod, 7, dt); r.z = ease(r.z, tilt + cz + Math.sin(t * .47 + id) * .02, 6, dt)
    this.head.position.z = ease(this.head.position.z, g === 'beso' ? .02 : -.1, 8, dt)
    this.blink -= dt; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.5
    const bl = this.blink < .13 && !g ? 0 : 1
    this.eyes.forEach((e, i) => {
      const shut = g === 'ojos' || (g === 'guino' && i === 1), want = shut ? 0 : g === 'cejas' ? 1.28 : g === 'guino' ? .86 : g === 'lengua' ? .92 : .98, { abre, sube } = this.mirada
      e.open = ease(e.open, want * bl * (g === 'cejas' ? 1 : abre), bl ? 16 : 45, dt); e.lid.rotation.x = .80 - e.open * 1.46; e.low.rotation.x = e.open > .3 ? .78 - sube : .55 - Math.min(sube, .1)
      e.x = ease(e.x, T.MathUtils.clamp(gx - r.y, -.55, .55), 18, dt); e.y = ease(e.y, T.MathUtils.clamp(gy - r.x + mira, -.35, .45), 18, dt); e.spin.rotation.set(e.y, e.x, 0)
    })
    this.brow = ease(this.brow, g === 'cejas' ? .17 : g === 'beso' ? .05 : m ? (m.sonrie ? .08 : -.05) : 0, k, dt)
    this.brows.forEach((b, i) => { b.position.y = this.brow - (g === 'guino' && i === 1 ? .07 : 0); b.position.z = -this.brow * .22 })
    const want = (g && MOUTH[g]) || ((this.voz > 0 && Math.sin(t * 17) > 0) || (m?.sonrie && this.queda > .2) ? 'mGrin' : 'mNeutral'); this.voz -= dt
    if (want !== this.mouthOn) { this.mouthK = ease(this.mouthK, 0, 26, dt); if (this.mouthK < .3) { this.mouths[this.mouthOn].visible = false; this.mouthOn = want; this.mouths[want].visible = true } }
    else this.mouthK = ease(this.mouthK, 1, 16, dt)
    const boca = this.mouths[this.mouthOn], pulse = g === 'beso' ? 1 + Math.max(0, Math.sin(t * 6)) * .16 : g === 'lengua' ? 1 + Math.sin(t * 9) * .04 : 1
    boca.scale.set(this.mouthK, this.mouthK * pulse, this.mouthK * pulse)
    // La espalda se inclina hacia la mesa cuando la mano va lejos.
    this.inclina = ease(this.inclina, this.alcanza ? .16 : m?.espalda ?? 0, this.alcanza ? 9 : 5, dt); this.busto.rotation.x = this.inclina + Math.sin(t * .8 + id) * .006; this.busto.position.y = CADERA + bota
    this.mueveBrazos(t, dt, g, m)
    // El tamborilero lleva el ritmo de lo que suena en sus cascos.
    if (this.id === 'nico' && !g) this.head.position.y = CUELLO - Math.abs(Math.sin(t * 3.4)) * .035
    if (this.abeja) { const a = this.abeja, u = t * .9; a.visible = !this.reposo; a.position.set(Math.sin(u) * 1.75, .75 + Math.sin(u * 2.3) * .45, Math.cos(u) * 1.35 + .2); a.rotation.set(0, u + Math.PI / 2, Math.sin(t * 5) * .2); for (const k of [2, 3]) a.children[k].rotation.z = (k === 2 ? 1 : -1) * (.5 + Math.sin(t * 60) * .5) }
  }

  private mueveBrazos(t: number, dt: number, g: GestureId | null, m: Movimiento | null) {
    const libre = this.brazos[1], carta = this.brazos[-1], hace = g && libre.tiene(g) ? g : null, vaiven = Math.sin(t * 1.7) * .012
    if (this.reposo) { carta.ve(REPOSO, dt); libre.ve(hace ? { ...GESTO, agarre: hace } : REPOSO, dt); return }
    const tell = !g && this.tell ? DELATA[this.tell] : null, alza = this.tell === 'cartas' && !g ? .34 : 0
    if (this.suelto) { carta.ve(REPOSO, dt); if (!m) { libre.ve(REPOSO, dt); return } } else carta.ve({ ...ABANICO, en: [ABANICO.en[0], ABANICO.en[1] + vaiven + alza, ABANICO.en[2] - alza * .3] }, dt)
    if (this.alcanza) { const p = this.body.parent!.worldToLocal(this.alcanza.clone()); libre.ve({ en: [p.x, p.y, p.z], punta: [-.25, -.25, 1], palma: [0, -1, -.25], codo: [.8, -.2, 0], agarre: 'plana', prisa: 26 }, dt) }
    else if ((tell || m) && !hace) { const p = (m ?? tell)!, u = Math.sin(t * p.ritmo), v = p.va; libre.ve({ ...p, en: [p.en[0] + v[0] * u, p.en[1] + v[1] * (p.ritmo > 12 ? Math.abs(u) : u), p.en[2] + v[2] * u], prisa: m?.prisa ?? (p.ritmo > 12 ? 24 : 12) }, dt) }
    else libre.ve(hace ? { ...GESTO, giro: Math.sin(t * 5) * .035, agarre: hace } : MESA, dt)
  }
}
