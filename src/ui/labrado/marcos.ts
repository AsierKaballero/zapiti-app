import type { FrameArt } from '../../content/prizes'
import { abanico, circulo, clavel, flor, hoja, marco, olivo } from './motivos'
import { direccion, labrado, type Labor, type Labrador } from './relieve'

/** Un marco mide 400 × 424 unidades, y su moldura, `MOLDURA`. El hueco es transparente. */
const ANCHO = 400, MOLDURA = 54
const esquinas = (l: Labrador, m: number, hace: () => void) => { for (const [x, y, g] of [[m, m, -.785], [l.W - m, m, .785], [l.W - m, l.H - m, 2.356], [m, l.H - m, -2.356]]) l.en(x, y, g, 1, hace) }
const filetes = (l: Labrador, labor: Labor) => { l.labra({ ...labor, linea: 7 }, marco(l, 5, 12)); l.labra({ ...labor, linea: 6 }, marco(l, MOLDURA - 4, 4)) }

const MARCOS: Record<FrameArt, { color: string; borde: string; dibuja: (l: Labrador) => void }> = {
  /** Madera de olivo con ramas talladas y pintadas. */
  olivo: { color: '#a8773f', borde: '#7a5028', dibuja(l) {
    filetes(l, { alto: .8, color: '#d8ae6a' }); const h: Labor = { alto: .8, color: '#8fa653' }
    l.recorre(MOLDURA / 2, 8, 46, (i) => { l.labra({ alto: .4, color: '#6a4a2c', linea: 3.4 }, (c) => { c.moveTo(-23, 0); c.lineTo(23, 0) }); for (const s of [-1, 1]) l.en(-8, 0, 1.57 - s * .55, 1, () => hoja(l, h, 27, 8)); l.labra({ alto: 1, color: '#33243a' }, (c) => c.ellipse(12, i % 2 ? 7 : -7, 6, 5, 0, 0, 6.2832)) })
    esquinas(l, 29, () => l.en(0, 20, 0, .36, () => olivo(l, h, { alto: 1, color: '#33243a' }, { alto: .5, color: '#6a4a2c' })))
  } },
  /** Encaje de bolillos sobre tela granate. */
  encaje: { color: '#8a2f3c', borde: '#5c1a27', dibuja(l) {
    const t: Labor = { alto: .7, color: '#f8eed9', tinte: .95 }
    l.labra({ ...t, linea: 5 }, marco(l, 4, 12)); l.labra({ ...t, linea: 5 }, marco(l, MOLDURA - 3, 4)); l.recorre(12, 6, 38, () => abanico(l, t, 20)); l.recorre(MOLDURA - 9, 4, 13, () => l.labra(t, circulo(2.6)))
    esquinas(l, 29, () => { l.labra({ alto: .2, color: '#8a2f3c' }, circulo(23)); l.labra({ ...t, linea: 3 }, circulo(21)); for (let i = 0; i < 8; i++) l.en(0, 0, i * .7854, 1, () => l.labra({ ...t, linea: 2.6 }, (c) => c.ellipse(0, -11, 3.6, 7.5, 0, 0, 6.2832))); l.labra({ alto: 1, color: '#e7c68a' }, circulo(4)) })
  } },
  /** Hierro forjado, con volutas como las de las rejas. */
  forja: { color: '#4d565e', borde: '#333a40', dibuja(l) {
    const h: Labor = { alto: .95, color: '#87929a' }; filetes(l, { alto: .9, color: '#6d777f' })
    l.recorre(MOLDURA / 2, 8, 58, () => { for (const s of [-1, 1]) l.labra({ ...h, linea: 5 }, (c) => { c.moveTo(0, 0); c.bezierCurveTo(s * 10, -16, s * 28, -12, s * 25, 2); c.bezierCurveTo(s * 22, 13, s * 11, 9, s * 14, 1) }); l.labra({ alto: 1, color: '#d9b25a' }, circulo(5)) })
    esquinas(l, 28, () => { l.labra({ alto: .5, color: '#4d565e' }, circulo(24)); for (let i = 0; i < 4; i++) l.en(0, 0, i * 1.5708, 1, () => hoja(l, { alto: 1, color: '#d9b25a' }, 23, 11)); l.labra(h, circulo(5)) })
  } },
  /** Cal blanca y geranios y claveles, como un balcón en mayo. */
  claveles: { color: '#f2e8d2', borde: '#d8c59c', dibuja(l) {
    const v: Labor = { alto: .6, color: '#5f8f4a' }, tonos: Labor[] = [{ alto: .9, color: '#d23a35' }, { alto: .9, color: '#f08a86' }, { alto: .9, color: '#e9b13a' }]
    filetes(l, { alto: .7, color: '#3f7a62' }); l.recorre(MOLDURA / 2, 8, 34, (i) => { for (const s of [-1, 1]) l.en(0, 0, s * 1.3, 1, () => hoja(l, v, 24, 9)); flor(l, tonos[i % 3], { alto: 1, color: '#fbe7ae' }, { r: 14 }) })
    esquinas(l, 30, () => { l.labra({ alto: .3, color: '#f2e8d2' }, circulo(24)); for (const s of [-1, 1]) l.en(0, 6, s * 1.1, 1, () => hoja(l, v, 34, 13)); l.en(0, 8, 0, .58, () => clavel(l, tonos[0], tonos[1], v)) })
  } },
}

export const marcoUrl = (art: FrameArt) => direccion(`marco ${art}`, () => {
  const ancho = 400, { color, borde, dibuja } = MARCOS[art], c = labrado({ ancho, alto: Math.round(ancho * 1.06), unidades: ANCHO, color, borde, trama: art === 'encaje' ? .08 : .04, luz: 1.3 }, dibuja)
  const k = ancho / ANCHO, m = MOLDURA * k, x = c.getContext('2d')!
  x.clearRect(m, m, c.width - 2 * m, c.height - 2 * m); x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.roundRect(0, 0, c.width, c.height, 14 * k); x.fill()
  return c
})
/** Parte de la imagen que ocupa la moldura, para `border-image`. */
export const CORTE = MOLDURA
