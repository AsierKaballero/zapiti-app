import * as T from 'three'
import type { Back } from '../content/prizes'
import { parseCard, type CardId } from '../engine'
import { reverso } from '../ui/labrado/reversos'
import { naipe, precarga, svgSuelto, type Serie } from '../ui/naipes'
import { outline, textura } from './materiales'

const W = 1, H = 1.54
/** Contorno con esquinas redondeadas; sirve para cartas, tablero y tapete. */
export function rectangulo(w: number, h: number, r: number) {
  const s = new T.Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}
/** Cuerpo de la carta: grosor, radio de las esquinas, redondeo del canto y cuánto se comba, todo respecto a su ancho. */
const GRUESO = .05, ESQUINA = .07, CANTO = .018, COMBA = .022
/** Alto de la comba en (x, y): el centro se levanta y las esquinas descansan. */
const comba = (x: number, y: number) => COMBA * (1 - (x * x + y * y * .35) / .458)
/** Lo que una carta ocupa de alto: lo que hay que subir la siguiente para que no se crucen. */
export const ALTO_CARTA = GRUESO + COMBA * .6
/**
 * La carta de una pieza: cara, canto redondeado y reverso. Son anillos del mismo contorno, para que la comba sea suave.
 * El grupo 0 es la cara, el 1 el canto y el 2 el reverso.
 */
const cuerpo = (() => {
  const borde = rectangulo(W, H, ESQUINA).getPoints(5).slice(0, -1), n = borde.length
  const dentro = (d: number) => borde.map((p) => [Math.sign(p.x) * Math.max(0, Math.abs(p.x) - d), Math.sign(p.y) * Math.max(0, Math.abs(p.y) - d)] as const)
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], g = new T.BufferGeometry()
  const anillo = (pts: readonly (readonly [number, number])[], z: number, alReves = false) => { for (const [x, y] of pts) { pos.push(x, y, z + comba(x, y)); uv.push(alReves ? .5 - x / W : x / W + .5, y / H + .5) } }
  const cose = (desde: number, anillos: number) => { for (let a = 0; a < anillos - 1; a++) for (let i = 0; i < n; i++) { const p = desde + a * n + i, q = desde + a * n + (i + 1) % n; idx.push(p, p + n, q, q, p + n, q + n) } }
  const cara = (z: number, reves: boolean) => {
    const desde = pos.length / 3, ks = [0, .2, .4, .6, .8, 1], fuera = dentro(CANTO), orden = reves ? [...ks].reverse() : ks, inicio = idx.length
    for (const k of orden) anillo(fuera.map(([x, y]) => [x * k, y * k]), z, reves)
    cose(desde, ks.length); g.addGroup(inicio, idx.length - inicio, reves ? 2 : 0)
  }
  cara(GRUESO / 2, false)
  const desde = pos.length / 3, inicio = idx.length, perfil = Array.from({ length: 9 }, (_, i) => (i / 8) * Math.PI)
  for (const a of perfil) anillo(dentro(CANTO * (1 - Math.sin(a))), Math.cos(a) * GRUESO / 2)
  cose(desde, perfil.length); g.addGroup(inicio, idx.length - inicio, 1)
  cara(-GRUESO / 2, true)
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals()
  return g
})()
/** Sombra de contacto: una mancha suave, algo mayor que la carta, que la despega de lo que tiene debajo. */
const mancha = (() => {
  const w = 128, h = 184, m = 20, c = document.createElement('canvas'); c.width = w; c.height = h
  const x = c.getContext('2d')!; x.filter = 'blur(7px)'; x.fillStyle = '#000'; x.beginPath(); x.roundRect(m, m, w - m * 2, h - m * 2, 8); x.fill()
  const k = W / (w - m * 2)
  return { forma: new T.PlaneGeometry(w * k, h * k), tinta: new T.MeshBasicMaterial({ color: 0x1c0c05, map: textura(c), transparent: true, opacity: .5, depthWrite: false }) }
})()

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

/** Nombre de la sombra de contacto dentro de cada carta: solo se ve cuando descansa sobre algo. */
const SOMBRA = 'sombra'
export const posa = (carta: T.Object3D, sobreAlgo: boolean) => { carta.getObjectByName(SOMBRA)!.visible = sobreAlgo }

/** Fabrica cartas y guarda las texturas de las últimas que se han visto. */
export class Baraja {
  private caras = new Map<CardId, Promise<T.MeshStandardMaterial>>()
  private atras?: T.Material
  private tinta = outline(.009)
  private filo = new T.MeshStandardMaterial({ color: 0xd2b983, roughness: .8 })

  private sierra: readonly CardId[] = []
  /** `sierra`: las cartas que se dibujan con la baraja de la Sierra. */
  async prepara(back: Back, sierra: readonly CardId[] = []) {
    this.sierra = sierra; await precarga(sierra.length ? ['comun', 'sierra'] : ['comun'])
    const dorso = reverso(back, 320)
    this.atras = new T.MeshStandardMaterial({ map: textura(dorso), bumpMap: textura(dorso, false), bumpScale: 2.5, roughness: .55 })
  }

  private frente(id: CardId) {
    let p = this.caras.get(id)
    if (p) this.caras.delete(id)
    else {
      const { rank, suit } = parseCard(id), serie: Serie = this.sierra.includes(id) ? 'sierra' : 'comun'
      p = Promise.all([pinta(naipe(rank, suit, serie), 512), relieve(naipe(rank, suit, serie, true), 384)]).then(([map, { bump, mr }]) =>
        new T.MeshStandardMaterial({ map: textura(map), color: 0xdcd7ce, bumpMap: bump, bumpScale: 9, metalnessMap: mr, roughnessMap: mr, metalness: 1, roughness: 1 }))
      p.catch(() => this.caras.delete(id))
    }
    this.caras.set(id, p)
    if (this.caras.size > 14) { const [vieja, m] = this.caras.entries().next().value!; this.caras.delete(vieja); m.then((x) => { for (const t of [x.map, x.bumpMap, x.metalnessMap]) t?.dispose(); x.dispose() }, () => {}) }
    return p
  }
  /** Carta boca arriba. */
  async carta(id: CardId) { return this.monta(await this.frente(id)) }
  /** Carta vista por detrás. */
  tapada() { const c = this.monta(this.atras!); posa(c, false); return c }
  private monta(front: T.Material) {
    const g = new T.Group(), carta = new T.Mesh(cuerpo, [front, this.filo, this.atras!]), sombra = new T.Mesh(mancha.forma, mancha.tinta)
    carta.add(new T.Mesh(cuerpo, this.tinta)); carta.castShadow = carta.receiveShadow = true; sombra.name = SOMBRA; sombra.position.set(.02, -.03, -GRUESO / 2 - .004); g.add(carta, sombra); return g
  }
}
