import * as T from 'three'
import type { GestureId } from '../engine'
import { cargaModelo, geometria, junta } from './malla'
import { softRamp, textura, type Materiales } from './materiales'

interface Meta { eye: [number, number, number, number]; mouth: [number, number, number]; skin: string }

const IRIS: Record<string, [string, string]> = {
  candela: ['#5b3517', '#a8702f'], eusebio: ['#4a5a3a', '#8b9a5e'], vitoria: ['#3e5b6b', '#86a9b5'],
  ovidio: ['#3b2a1c', '#7d5530'], fermin: ['#46603f', '#93a765'], remedios: ['#4b3a24', '#9a7a3c'],
}
/** Sombreros con textura propia; los demás son de tela. */
const HAT: Record<string, 'straw' | 'scarf'> = { candela: 'straw', vitoria: 'scarf' }
const HAIR = ['hair', 'must', 'beard', 'browL', 'browR']
const MOUTH: Partial<Record<GestureId, string>> = { beso: 'mKiss', lengua: 'mTongue', guino: 'mGrin' }
const ease = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))

function ojo(iris: [string, string]) {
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
  private hands: Partial<Record<GestureId, T.Mesh>> = {}
  private brows: T.Mesh[] = []
  private eyes: { spin: T.Group; lid: T.Group; low: T.Mesh; open: number; x: number; y: number }[]
  private gesture: GestureId | null = null
  private t = Math.random() * 20
  private blink = 1 + Math.random() * 3
  private brow = 0
  private mouthOn = 'mNeutral'
  private mouthK = 1
  private handK = 0
  private handOn: GestureId | null = null
  private sac = { x: 0, y: 0, n: 0 }
  private nod = 0
  private voz = 0

  static async crea(id: string, mats: Materiales) {
    return new Jugador(id, await cargaModelo<Meta>(`jugador-${id}`), mats)
  }

  private constructor(id: string, modelo: Awaited<ReturnType<typeof cargaModelo<Meta>>>, mats: Materiales) {
    this.id = id
    const { meta } = modelo, [ex, ey, ez, er] = meta.eye, NECK = -1.25, k = new T.Color()
    const pieza = (nombre: string) => {
      const { g, color, n } = geometria(modelo, nombre), col = new Float32Array(n * 3), ao = new Float32Array(n)
      for (let i = 0; i < n; i++) { k.setRGB(color[i * 4] / 255, color[i * 4 + 1] / 255, color[i * 4 + 2] / 255, T.SRGBColorSpace); col.set([k.r, k.g, k.b], i * 3); ao[i] = color[i * 4 + 3] / 255 }
      g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('ao', new T.BufferAttribute(ao, 1)); g.computeBoundingSphere()
      return { g, n }
    }
    this.head.position.set(0, NECK, -.1); this.root.add(this.body, this.head); this.face.position.set(0, -NECK, .1); this.head.add(this.face)
    const nombres = Object.keys(modelo.piezas), ropa = nombres.filter((n) => n.startsWith('cloth')).map((n) => pieza(n).g)
    const monta = (g: T.BufferGeometry, material: T.Material, menor: boolean, tinta = true) => {
      const mesh = new T.Mesh(g, material); mesh.castShadow = tinta && !menor; mesh.receiveShadow = true
      if (tinta) mesh.add(new T.Mesh(g, menor ? mats.inkThin : mats.ink))
      return mesh
    }
    this.body.add(monta(junta(ropa), mats.cloth, false))
    for (const nombre of nombres.filter((n) => !n.startsWith('cloth'))) {
      const { g, n } = pieza(nombre), menor = n < 700
      if (nombre.startsWith('h_')) {
        const mesh = monta(g, mats.skin, menor); mesh.visible = false; this.hands[nombre.slice(2) as GestureId] = mesh; this.root.add(mesh)
      } else if (/^m[A-Z]/.test(nombre)) {
        g.translate(-meta.mouth[0], -meta.mouth[1], -meta.mouth[2])
        const mesh = monta(g, mats.mouth, menor, false); mesh.position.fromArray(meta.mouth); mesh.visible = false; this.mouths[nombre] = mesh; this.face.add(mesh)
      } else {
        const ceja = nombre.startsWith('brow')
        const mesh = monta(g, nombre === 'glasses' ? mats.mouth : HAIR.includes(nombre) ? mats.hair : nombre === 'skin' ? mats.skin : nombre === 'hat0' ? mats[HAT[id] ?? 'cloth'] : mats.cloth, menor, !ceja && nombre !== 'glasses')
        if (ceja) this.brows.push(mesh)
        this.face.add(mesh)
      }
    }
    const eyeMat = new T.MeshStandardMaterial({ map: ojo(IRIS[id] ?? IRIS.candela), roughness: .12 })
    const lidMat = new T.MeshToonMaterial({ color: new T.Color(meta.skin).multiply(new T.Color('#eed3c4')), gradientMap: softRamp, side: T.DoubleSide })
    const lash = new T.MeshBasicMaterial({ color: 0x24140d }), seg = 28
    this.eyes = [1, -1].map((s) => {
      const e = new T.Group(); e.position.set(s * ex, ey, ez); this.face.add(e)
      const spin = new T.Group(); spin.add(new T.Mesh(new T.SphereGeometry(er, 28, 20), eyeMat)); e.add(spin)
      const lid = new T.Group(); lid.add(new T.Mesh(new T.SphereGeometry(er * 1.07, seg, seg / 2, 0, Math.PI * 2, 0, Math.PI / 2), lidMat))
      const edge = new T.Mesh(new T.TorusGeometry(er * 1.075, er * .075, 6, 36, Math.PI), lash); edge.rotation.x = Math.PI / 2; lid.add(edge)
      const low = new T.Mesh(new T.SphereGeometry(er * 1.05, seg, seg / 2, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat); low.rotation.x = .78
      e.add(lid, low); return { spin, lid, low, open: 1, x: 0, y: 0 }
    })
    this.mouths.mNeutral.visible = true
  }

  gesto(g: GestureId | null) { this.gesture = g }
  /** Asiente, como quien aprueba una jugada. */
  asiente() { this.nod = 1 }
  /** Deja la postura ya hecha, para una foto. */
  posa() { this.t = 0; this.blink = 99; for (let i = 0; i < 90; i++) { this.sac = { x: 0, y: 0, n: 9 }; this.update(.04) } }
  habla(segundos = .8) { this.voz = segundos }

  update(dt: number) {
    const t = this.t += dt, g = this.gesture, id = this.id.length, k = 11
    this.body.scale.set(1 + Math.sin(t * 1.7) * .005, 1 + Math.sin(t * 1.7) * .008, 1 + Math.sin(t * 1.7) * .014)
    this.sac.n -= dt; if (this.sac.n < 0) { this.sac = { x: (Math.random() - .5) * .3, y: (Math.random() - .5) * .16, n: .8 + Math.random() * 2.2 } }
    const calm = g ? .15 : 1, gx = this.gaze.x + this.sac.x * calm, gy = this.gaze.y + this.sac.y * calm
    this.nod = Math.max(0, this.nod - dt * .9)
    const tilt = g === 'guino' ? -.13 : g === 'beso' ? .07 : 0, up = g === 'cejas' ? -.07 : g === 'lengua' ? .06 : g === 'ojos' ? .10 : 0
    const r = this.head.rotation
    r.y = ease(r.y, gx * .45 + Math.sin(t * .6 + id) * .03, 5, dt); r.x = ease(r.x, gy * .4 + up + Math.sin(t * .9) * .015 + Math.sin(this.nod * 18) * .10 * this.nod, 7, dt); r.z = ease(r.z, tilt + Math.sin(t * .47 + id) * .02, 6, dt)
    this.head.position.z = ease(this.head.position.z, g === 'beso' ? .02 : -.1, 8, dt)
    this.blink -= dt; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.5
    const bl = this.blink < .13 && !g ? 0 : 1
    this.eyes.forEach((e, i) => {
      const shut = g === 'ojos' || (g === 'guino' && i === 1), want = shut ? 0 : g === 'cejas' ? 1.28 : g === 'guino' ? .86 : g === 'lengua' ? .92 : .98
      e.open = ease(e.open, want * bl, bl ? 16 : 45, dt); e.lid.rotation.x = .80 - e.open * 1.46; e.low.rotation.x = e.open > .5 ? .78 : .55
      e.x = ease(e.x, T.MathUtils.clamp(gx - r.y, -.55, .55), 18, dt); e.y = ease(e.y, T.MathUtils.clamp(gy - r.x, -.35, .35), 18, dt); e.spin.rotation.set(e.y, e.x, 0)
    })
    this.brow = ease(this.brow, g === 'cejas' ? .17 : g === 'beso' ? .05 : 0, k, dt)
    this.brows.forEach((b, i) => { b.position.y = this.brow - (g === 'guino' && i === 1 ? .07 : 0); b.position.z = -this.brow * .22 })
    const want = (g && MOUTH[g]) || (this.voz > 0 && Math.sin(t * 17) > 0 ? 'mGrin' : 'mNeutral'); this.voz -= dt
    if (want !== this.mouthOn) { this.mouthK = ease(this.mouthK, 0, 26, dt); if (this.mouthK < .3) { this.mouths[this.mouthOn].visible = false; this.mouthOn = want; this.mouths[want].visible = true } }
    else this.mouthK = ease(this.mouthK, 1, 16, dt)
    const m = this.mouths[this.mouthOn], pulse = g === 'beso' ? 1 + Math.max(0, Math.sin(t * 6)) * .16 : g === 'lengua' ? 1 + Math.sin(t * 9) * .04 : 1
    m.scale.set(this.mouthK, this.mouthK * pulse, this.mouthK * pulse)
    const hand = g && this.hands[g] ? g : null
    if (hand && this.handOn !== hand) { if (this.handOn) this.hands[this.handOn]!.visible = false; this.handOn = hand; this.hands[hand]!.visible = true; this.handK = 0 }
    this.handK = ease(this.handK, hand ? 1 : 0, hand ? 9 : 12, dt)
    if (this.handOn) { const h = this.hands[this.handOn]!; if (!hand && this.handK < .03) { h.visible = false; this.handOn = null }
      const q = 1 - this.handK; h.position.set(1.02, -1.42 - q * 1.7, .95 - q * .2); h.rotation.set(.12 + q * .7, Math.PI + -.18, -.10 + Math.sin(t * 5) * .035 * this.handK); h.scale.setScalar(.96) }
  }
}
