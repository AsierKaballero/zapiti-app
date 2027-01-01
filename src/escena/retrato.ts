import * as T from 'three'
import type { GestureId } from '../engine'
import type { Traits } from '../profile/traits'
import { Jugador } from './jugador'
import { materiales } from './materiales'

/** Luz, cámara y fondo transparente con los que se fotografía a los personajes. */
export class Estudio {
  readonly lienzo: HTMLCanvasElement
  readonly escena = new T.Scene()
  readonly mats = materiales()
  private r: T.WebGLRenderer
  private cam: T.PerspectiveCamera
  private mapa: T.WebGLRenderTarget

  /** `medio`: de cintura para arriba, para que se vea la ropa. */
  constructor(ancho: number, alto: number, encuadre: 'busto' | 'medio' = 'busto', densidad = 2, lienzo = document.createElement('canvas')) {
    this.lienzo = lienzo
    const r = this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, preserveDrawingBuffer: true })
    r.setPixelRatio(densidad); r.setSize(ancho, alto, false); r.shadowMap.enabled = true; r.toneMapping = T.NoToneMapping; r.setClearColor(0, 0)
    const cam = this.cam = new T.PerspectiveCamera(20, ancho / alto, .5, 60)
    if (encuadre === 'busto') { cam.position.set(.5, .5, 13.4); cam.lookAt(0, -.28, 0) } else { cam.position.set(.5, .2, 15.6); cam.lookAt(0, -.72, 0) }
    const env = new T.Scene(), pm = new T.PMREMGenerator(r), luz = new T.Mesh(new T.BoxGeometry(5, .1, 4), new T.MeshBasicMaterial({ color: new T.Color('#fff1d8').multiplyScalar(7) }))
    env.background = new T.Color('#8a7a68'); luz.position.set(-3, 8, 3); env.add(luz); this.mapa = pm.fromScene(env, .04); pm.dispose()
    const k = new T.DirectionalLight('#ffecd0', 2); k.position.set(-5, 6, 8); k.castShadow = true; k.shadow.bias = -.0008; k.shadow.normalBias = .035
    this.escena.environment = this.mapa.texture; this.escena.environmentIntensity = .55; this.escena.add(k, new T.HemisphereLight('#f2f0ff', '#a5836a', 2.4))
  }

  dibuja() { this.r.render(this.escena, this.cam) }
  foto(ancho: number, alto: number): string {
    this.dibuja()
    const o = document.createElement('canvas'); o.width = ancho; o.height = alto
    const x = o.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(this.lienzo, 0, 0, ancho, alto); return o.toDataURL('image/webp', .86)
  }
  cierra() {
    this.escena.traverse((o) => { if (o instanceof T.Mesh) o.geometry.dispose() })
    Object.values(this.mats).forEach((m) => m.dispose()); this.mapa.dispose(); this.r.dispose(); this.r.forceContextLoss()
  }
}

/** Foto de un personaje, con el mismo encuadre que las de `src/ui/retratos`. */
export async function retrata(id: string, atuendo: string | null = null, gesto: GestureId | null = null, rasgos: Traits | null = null): Promise<string> {
  const e = new Estudio(320, 352)
  try {
    const j = await Jugador.crea(id, e.mats, { atuendo, rasgos })
    e.escena.add(j.root); j.gaze = { x: .03, y: .02 }; j.gesto(gesto); j.posa(); return e.foto(320, 352)
  } finally { e.cierra() }
}
