import type { Back, BackArt } from '../../content/prizes'
import { abanico, abeja, bellota, circulo, clavel, encina, estrella, flor, hoja, marco, olivo, racimo, trucha } from './motivos'
import { direccion, labrado, type Labor, type Labrador } from './relieve'

/** Un reverso mide 500 × 770 unidades: orla, fondo repetido y un medallón que se ve igual del derecho y del revés. */
const ANCHO = 500
type Dibujo = (l: Labrador, linea: Labor) => void

const orla = (l: Labrador, t: Labor) => { l.labra({ ...t, linea: 6 }, marco(l, 40, 30)); l.labra({ ...t, linea: 2.5 }, marco(l, 84, 14)) }
/** Medallón con un dibujo en cada mitad, para que no haya carta cabeza abajo. */
const medallon = (l: Labrador, t: Labor, fondo: string, hace: () => void) => l.en(l.W / 2, l.H / 2, 0, 1, () => {
  l.labra({ alto: -.3, color: fondo }, (c) => c.ellipse(0, 0, 112, 168, 0, 0, 6.2832)); l.labra({ ...t, linea: 6 }, (c) => c.ellipse(0, 0, 112, 168, 0, 0, 6.2832)); l.labra({ ...t, linea: 2.5 }, (c) => c.ellipse(0, 0, 100, 156, 0, 0, 6.2832))
  for (const g of [0, Math.PI]) l.en(0, 0, g, 1, hace)
})
/** Repite algo al tresbolillo por el fondo, centrado. */
const fondo = (l: Labrador, paso: number, hace: (i: number) => void) => {
  const alto = paso * .86, filas = Math.floor((l.H / 2 - 88 - paso * .4) / alto), caben = Math.floor((l.W - 176) / paso)
  let n = 0
  for (let f = -filas; f <= filas; f++) { const m = caben - Math.abs(f % 2); for (let i = 0; i < m; i++) l.en(l.W / 2 + (i - (m - 1) / 2) * paso, l.H / 2 + f * alto, 0, 1, () => hace(n++)) }
}

const DIBUJOS = {
  /** Celosía de rombos con flores, y la uva de las boigas. */
  rombos(l, t) {
    for (let i = -12; i <= 12; i++) for (const s of [1, -1]) l.labra({ alto: .4, color: t.color, tinte: .55, linea: 2.6 }, (c) => { for (const [a, b] of corta(l.W / 2 + i * 48, s, 86, l.H - 86, 86, l.W - 86)) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]) } })
    for (let f = -7; f <= 7; f++) for (let i = -3; i <= 3; i++) { const x = l.W / 2 + i * 48 + (f % 2 ? 0 : 24); if (x > 100 && x < l.W - 100) l.en(x, l.H / 2 + f * 37.375, 0, 1, () => { for (let g = 0; g < 4; g++) l.en(0, 0, g * 1.5708, 1, () => l.labra({ ...t, tinte: .75 }, (c) => c.ellipse(0, -5.5, 2.8, 4.6, 0, 0, 6.2832))) }) }
    l.recorre(62, 16, 30, (i) => (i % 2 ? l.labra(t, circulo(4)) : l.labra(t, (c) => { c.moveTo(0, -10); c.lineTo(10, 0); c.lineTo(0, 10); c.lineTo(-10, 0); c.closePath() })))
    orla(l, t); medallon(l, t, '#7c1f14', () => l.en(0, -72, 0, 1.12, () => racimo(l, { alto: .9, color: t.color }, { alto: .6, color: t.color, tinte: .8 })))
  },
  /** Ramas de olivo. */
  olivo(l, t) {
    const h: Labor = { alto: .6, color: '#a9b873' }, f: Labor = { alto: 1, color: '#2c2230' }
    fondo(l, 62, (i) => l.en(0, 22, i % 2 ? .5 : -.5, .42, () => olivo(l, { ...h, tinte: .75 }, f, { alto: .4, color: '#8a6a3c' })))
    l.recorre(62, 16, 27, (i) => l.en(-10, 0, 1.57 + (i % 2 ? .45 : -.45), 1, () => hoja(l, { ...h, tinte: .9 }, 27, 8)))
    orla(l, t); medallon(l, t, '#3c4c22', () => { for (const s of [-1, 1]) l.en(s * 7, -12, s * .36, .9, () => olivo(l, { alto: .75, color: '#c3cf92' }, f, { alto: .5, color: '#a07c48' })) })
  },
  /** Bellotas y hojas de encina. */
  bellota(l, t) {
    const h: Labor = { alto: .6, color: '#8a9a4e' }, f: Labor = { alto: .9, color: '#c98a45' }, c: Labor = { alto: .7, color: '#e2bd84' }
    fondo(l, 62, (i) => l.en(0, -12, i % 2 ? .4 : -.4, .74, () => bellota(l, f, c)))
    l.recorre(62, 16, 34, (i) => (i % 2 ? l.labra(t, circulo(4.5)) : l.en(0, 7, 0, 1, () => hoja(l, { ...h, tinte: .9 }, 19, 9))))
    orla(l, t); medallon(l, t, '#4d2e17', () => l.en(0, -66, 0, 1.1, () => encina(l, h, f, c)))
  },
  /** Luna y estrellas. */
  luna(l, t) {
    fondo(l, 50, (i) => (i % 3 ? l.labra({ ...t, tinte: .8 }, circulo(3.4)) : estrella(l, { ...t, tinte: .9 }, 15)))
    l.recorre(62, 16, 32, (i) => (i % 2 ? l.labra(t, circulo(3.6)) : estrella(l, t, 12)))
    orla(l, t); medallon(l, t, '#1b2444', () => { l.en(0, -76, -.4, 1, () => l.labra({ alto: .8, color: '#f3ecc4' }, (c) => { c.arc(0, 0, 48, .9, 5.38); c.quadraticCurveTo(-16, 0, 30, 37.6) })); for (const [x, y, r] of [[40, -106, 11], [56, -52, 8], [-58, -26, 8], [18, -28, 6]]) l.en(x, y, 0, 1, () => estrella(l, t, r, 4)) })
  },
  /** Llamas y chispas. */
  lumbre(l, t) {
    const llama = (k: number) => { for (const [e, color, alto] of [[1, '#c9452a', .6], [.66, '#f08a35', .8], [.34, '#fbd77c', 1]] as const) l.en(0, 30 * (1 - e), 0, e * k, () => l.labra({ alto, color }, (c) => { c.moveTo(0, 32); c.bezierCurveTo(-42, 32, -36, -10, -16, -26); c.bezierCurveTo(-16, -8, -6, -6, -4, -16); c.bezierCurveTo(-4, -40, -10, -44, 2, -64); c.bezierCurveTo(6, -40, 30, -28, 30, 4); c.bezierCurveTo(30, 22, 18, 32, 0, 32) })) }
    fondo(l, 58, (i) => (i % 2 ? llama(.42) : l.labra({ ...t, tinte: .8 }, circulo(3.6))))
    l.recorre(62, 16, 26, () => l.labra(t, (c) => { c.moveTo(-9, 8); c.quadraticCurveTo(0, -18, 9, 8); c.quadraticCurveTo(0, 1, -9, 8) }))
    orla(l, t); medallon(l, t, '#241615', () => l.en(0, -60, 0, 1.15, () => llama(1)))
  },
  /** Encaje de bolillos sobre granate. */
  encaje(l, t) {
    for (let y = 104, f = 0; y < l.H - 110; y += 34, f++) for (let i = 0; i < 5 - (f % 2); i++) l.en(l.W / 2 + (i - (4 - (f % 2)) / 2) * 62, y, 0, 1, () => abanico(l, { ...t, tinte: .6, alto: .4 }, 30))
    l.recorre(46, 18, 31, () => abanico(l, t, 15)); orla(l, t)
    medallon(l, t, '#5c1a2b', () => { for (let i = -2; i <= 2; i++) l.en(0, 0, i * .6283, 1, () => l.en(0, -i * i * 2 - 74, 0, 1, () => abanico(l, t, 24))); for (let i = -2; i <= 2; i++) l.en(0, 0, i * .6283, 1, () => l.labra({ ...t, linea: 3 }, (c) => c.ellipse(0, -40, 9, 26, 0, 0, 6.2832))) })
  },
  /** Jara y abejas. */
  jara(l, t) {
    const petalo: Labor = { alto: .8, color: '#fbf6e6' }, oro: Labor = { alto: 1, color: '#eebb3a' }, v: Labor = { alto: .6, color: '#86a765' }
    fondo(l, 64, (i) => { for (const s of [-1, 1]) l.en(0, 0, s * 1.9 + i, 1, () => hoja(l, v, 31, 9)); l.en(0, 0, i, 1, () => flor(l, petalo, oro, { r: 20, mancha: '#8a2a40' })) })
    l.recorre(62, 16, 29, (i) => l.en(-11, 0, 1.57 + (i % 2 ? .4 : -.4), 1, () => hoja(l, v, 27, 8)))
    orla(l, t); medallon(l, t, '#1f3a30', () => { l.en(0, -98, .25, .85, () => abeja(l, { alto: .9, color: '#f3c14a' }, { alto: .9, color: '#3a2413' }, { alto: .5, color: '#fff6dc', tinte: .85 })); for (const s of [-1, 1]) l.en(s * 40, -38, s, 1, () => flor(l, petalo, oro, { r: 27, mancha: '#8a2a40' })) })
  },
  /** Claveles de balcón. */
  claveles(l, t) {
    const rojo: Labor = { alto: .85, color: '#d23a35' }, rosa: Labor = { alto: .7, color: '#f19a90' }, v: Labor = { alto: .6, color: '#7fa65f' }
    fondo(l, 66, (i) => l.en(0, 2, i % 2 ? .35 : -.35, .46, () => clavel(l, i % 3 ? rojo : rosa, i % 3 ? rosa : rojo, v)))
    l.recorre(62, 16, 30, (i) => (i % 2 ? flor(l, { ...rosa, tinte: .9 }, t, { r: 11 }) : l.en(-11, 0, 1.57, 1, () => hoja(l, v, 24, 8))))
    orla(l, t); medallon(l, t, '#173227', () => { for (const s of [-1, 1]) l.en(0, -14, s * .8, 1, () => hoja(l, v, 82, 20)); l.en(0, -76, 0, 1.15, () => clavel(l, rojo, rosa, v)) })
  },
  /** Truchas en el agua de los regatos. */
  trucha(l, t) {
    const pez: Labor = { alto: .8, color: '#dfe9e4' }, aleta: Labor = { alto: .6, color: '#a9c6cc' }, mota: Labor = { alto: .5, color: '#a04a35' }, agua: Labor = { alto: .45, color: '#a9d2e6', tinte: .6 }
    fondo(l, 62, (i) => (i % 2 ? l.en(0, 0, i % 4 === 1 ? -.3 : 2.84, .46, () => trucha(l, pez, aleta, mota)) : l.labra({ ...agua, linea: 3.4 }, (c) => { for (const y of [-7, 3]) { c.moveTo(-20, y); c.quadraticCurveTo(-10, y - 9, 0, y); c.quadraticCurveTo(10, y + 9, 20, y) } })))
    l.recorre(62, 16, 30, (_, p) => l.labra({ ...t, linea: 3.6 }, (c) => { c.moveTo(-p / 2, 6); c.bezierCurveTo(-4, 6, -6, -12, 4, -12); c.bezierCurveTo(13, -12, 11, 0, 5, -2); c.moveTo(-p / 4, 6); c.lineTo(p / 2, 6) }))
    orla(l, t); medallon(l, t, '#173f50', () => { l.en(4, -74, -.25, 1.05, () => trucha(l, pez, aleta, mota)); for (const [x, y] of [[62, -96], [70, -112], [-54, -112]]) l.labra({ ...agua, linea: 3 }, circulo(5, x, y)) })
  },
} satisfies Record<BackArt, Dibujo>

/** Trozo de una diagonal que pasa por (x, arriba) y cabe en la caja. */
function corta(x: number, s: number, y0: number, y1: number, x0: number, x1: number): [[number, number], [number, number]][] {
  const k = 24 / 37.375, t0 = s > 0 ? (x0 - x) / k : (x - x1) / k, t1 = s > 0 ? (x1 - x) / k : (x - x0) / k, a = Math.max(0, t0), b = Math.min(y1 - y0, t1)
  return a < b ? [[[x + s * k * a, y0 + a], [x + s * k * b, y0 + b]]] : []
}

/** El reverso entero, con su canto de papel. */
export const reverso = ({ color, line, art }: Back, ancho: number): HTMLCanvasElement =>
  labrado({ ancho, alto: Math.round(ancho * 1.54), unidades: ANCHO, color, borde: color, trama: .04, luz: 1.25, hilo: false }, (l) => {
    DIBUJOS[art](l, { alto: .6, color: line, tinte: .9 })
    l.labra({ alto: 0, color: '#fff8e8' }, (c) => { c.moveTo(0, 0); c.lineTo(0, l.H); c.lineTo(l.W, l.H); c.lineTo(l.W, 0); c.closePath(); c.roundRect(24, 24, l.W - 48, l.H - 48, 22) })
  })
export const reversoUrl = (back: Back) => direccion(`reverso ${back.art}`, () => reverso(back, 300))
