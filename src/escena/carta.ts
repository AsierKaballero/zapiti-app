import * as T from 'three'
import type { Back } from '../content/prizes'
import { parseCard, type CardId } from '../engine'
import { reverso } from '../ui/labrado/reversos'
import { naipe, naipeAntiguo, precarga, svgSuelto } from '../ui/naipes'
import { textura } from './materiales'

const W = 1, H = 1.54
/** Contorno con esquinas redondeadas; sirve para cartas, tablero y tapete. */
export function rectangulo(w: number, h: number, r: number) {
  const s = new T.Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}
const cara = (() => { const g = new T.ShapeGeometry(rectangulo(W, H, .07), 6), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + .5, p.getY(i) / H + .5); return g })()
const canto = new T.ExtrudeGeometry(rectangulo(W, H, .07), { depth: .012, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -.012)

async function pinta(dibujo: string, w: number) {
  const svg = await svgSuelto(dibujo)
  return new Promise<HTMLCanvasElement>((ok, ko) => {
    const i = new Image()
    i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * H); c.getContext('2d', { willReadFrequently: true })!.drawImage(i, 0, 0, c.width, c.height); ok(c) }
    i.onerror = () => ko(new Error('No se ha podido dibujar la carta')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  })
}

/** Relieve y oro: el símbolo se levanta del papel y lo dorado refleja la luz. */
async function relieve(solo: string, w: number) {
  const c = await pinta(solo, w), x = c.getContext('2d')!, d = x.getImageData(0, 0, c.width, c.height)
  const sw = Math.round(w / 3), sh = Math.round(c.height / 3), small = document.createElement('canvas'); small.width = sw; small.height = sh
  const s = small.getContext('2d')!; s.imageSmoothingQuality = 'high'; s.fillStyle = '#000'; s.fillRect(0, 0, sw, sh)
  const h = document.createElement('canvas'); h.width = c.width; h.height = c.height
  const hx = h.getContext('2d')!, m = hx.createImageData(c.width, c.height), g = x.createImageData(c.width, c.height)
  for (let i = 0; i < d.data.length; i += 4) {
    const r = d.data[i], v = d.data[i + 1], b = d.data[i + 2], k = d.data[i + 3] / 255, oro = k && r > 200 && v > 150 && b < 90
    g.data[i] = g.data[i + 1] = g.data[i + 2] = k * (150 + (r * .3 + v * .6 + b * .1) * .4); g.data[i + 3] = 255
    m.data[i + 1] = oro ? 90 : k ? 110 : 150; m.data[i + 2] = oro ? 46 : 0; m.data[i + 3] = 255
  }
  hx.putImageData(m, 0, 0); x.putImageData(g, 0, 0); s.drawImage(c, 0, 0, sw, sh); x.imageSmoothingQuality = 'high'; x.globalAlpha = .65; x.drawImage(small, 0, 0, c.width, c.height)
  return { bump: textura(c, false), mr: textura(h, false) }
}

/** Fabrica cartas y guarda las texturas de las últimas que se han visto. */
export class Baraja {
  private caras = new Map<CardId, Promise<T.MeshStandardMaterial>>()
  private atras?: T.Material
  private filo = new T.MeshBasicMaterial({ color: 0x2a1710 })

  private antiguas: readonly CardId[] = []
  /** `antiguas`: las que se dibujan como en la baraja de antes. */
  async prepara(back: Back, antiguas: readonly CardId[] = []) { this.antiguas = antiguas; await precarga(); this.atras = new T.MeshBasicMaterial({ map: textura(reverso(back, 320)) }) }

  private frente(id: CardId) {
    let p = this.caras.get(id)
    if (p) this.caras.delete(id)
    else {
      const { rank, suit } = parseCard(id)
      p = Promise.all([pinta(this.antiguas.includes(id) ? naipeAntiguo(rank, suit) : naipe(rank, suit), 512), relieve(naipe(rank, suit, true), 384)]).then(([map, { bump, mr }]) =>
        new T.MeshStandardMaterial({ map: textura(map), color: 0xdcd7ce, bumpMap: bump, bumpScale: 5, metalnessMap: mr, roughnessMap: mr, metalness: 1, roughness: 1 }))
      p.catch(() => this.caras.delete(id))
    }
    this.caras.set(id, p)
    if (this.caras.size > 14) { const [vieja, m] = this.caras.entries().next().value!; this.caras.delete(vieja); m.then((x) => { for (const t of [x.map, x.bumpMap, x.metalnessMap]) t?.dispose(); x.dispose() }, () => {}) }
    return p
  }
  /** Carta boca arriba. */
  async carta(id: CardId) { return this.monta(await this.frente(id)) }
  /** Carta vista por detrás. */
  tapada() { return this.monta(this.atras!) }
  private monta(front: T.Material) {
    const g = new T.Group(), f = new T.Mesh(cara, front), b = new T.Mesh(cara, this.atras), e = new T.Mesh(canto, this.filo)
    f.position.z = .007; b.position.z = -.019; b.rotation.y = Math.PI; e.castShadow = true; g.add(f, b, e); return g
  }
}
