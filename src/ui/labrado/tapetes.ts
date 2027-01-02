import type { Felt, FeltArt } from '../../content/prizes'
import { abanico, abeja, bellota, cantueso, cesta, circulo, clavel, encina, estrella, flor, hoja, marco, molino, mortero, olivo, romero, trucha } from './motivos'
import { VILLAGES } from '../../content/villages'
import { ROUTE } from '../../tour/tour'
import { direccion, labrado, type Labor, type Labrador } from './relieve'

/** Unidades del ancho de un tapete. El canto lleva cenefa; el centro va más suave, que ahí caen las cartas. */
const ANCHO = 700
const ESQUINAS = (l: Labrador, m: number) => [[m, m, 0], [l.W - m, m, 1], [l.W - m, l.H - m, 2], [m, l.H - m, 3]] as const
/** Algo en cada esquina, mirando al centro. */
const esquinas = (l: Labrador, m: number, hace: () => void, escala = 1) => { for (const [x, y, i] of ESQUINAS(l, m)) l.en(x, y, (i * Math.PI) / 2 + Math.PI * .75, escala, hace) }
const pespunte = (l: Labrador, m: number, r: number, color: string) => l.recorre(m, r, 17, () => l.labra({ alto: .7, color, linea: 4 }, (c) => { c.moveTo(-4.5, 0); c.lineTo(4.5, 0) }))
const centro = (l: Labrador, escala: number, hace: () => void) => l.en(l.W / 2, l.H / 2, 0, escala, hace)

/** Cada dibujo, con los mismos colores del tapete. Añadir un tapete pide su dibujo aquí. */
const DIBUJOS = {
  /** Paño liso con una greca de espigas en el mismo tono. */
  pano(l: Labrador) {
    const v: Labor = { alto: .5 }
    l.labra({ alto: -.5, linea: 5 }, marco(l, 34, 62)); l.labra({ alto: -.5, linea: 5 }, marco(l, 92, 30))
    l.recorre(63, 46, 30, () => { for (const s of [-1, 1]) l.en(0, 0, Math.PI / 2 + s * .6, 1, () => hoja(l, v, 27, 9)) })
    centro(l, 1, () => { l.labra({ alto: -.4, linea: 4 }, circulo(104)); for (let i = 0; i < 8; i++) l.en(0, 0, i * .7854, 1, () => l.en(0, -16, 0, 1, () => hoja(l, { alto: .45 }, 74, 20))); l.labra({ alto: .6 }, circulo(11)) })
  },
  /** Encaje de bolillos, el de Acebo: cenefa de abanicos sobre red de rombos. */
  encaje(l: Labrador) {
    const h: Labor = { alto: .6, color: '#f4e7cf', tinte: .95 }, claro: Labor = { ...h, tinte: .5, alto: .4 }
    l.recorre(20, 60, 20, () => { l.labra({ ...h, linea: 2.4 }, (c) => { c.moveTo(-10, 4); c.lineTo(10, 34); c.moveTo(10, 4); c.lineTo(-10, 34) }); l.labra(h, circulo(3, 0, 19)) })
    l.labra({ ...h, linea: 5 }, marco(l, 22, 58)); l.labra({ ...h, linea: 5 }, marco(l, 56, 34))
    l.recorre(58, 30, 66, () => abanico(l, h, 32))
    centro(l, 1, () => {
      for (let i = 0; i < 12; i++) l.en(0, 0, i * .5236, 1, () => l.en(0, 108, 0, 1, () => abanico(l, claro, 29)))
      for (let i = 0; i < 24; i++) l.en(0, 0, i * .2618, 1, () => l.labra({ ...claro, linea: 2.4 }, (c) => { c.moveTo(-9, 62); c.lineTo(9, 104); c.moveTo(9, 62); c.lineTo(-9, 104) }))
      for (const r of [62, 106]) l.labra({ ...claro, linea: 4 }, circulo(r))
      for (let i = 0; i < 6; i++) l.en(0, 0, i * 1.0472, 1, () => l.labra({ ...claro, linea: 3 }, (c) => c.ellipse(0, -33, 12, 26, 0, 0, 6.2832)))
    })
  },
  /** Regatos: el agua que baja por las calles de San Martín de Trevejo. */
  regatos(l: Labrador) {
    const o: Labor = { alto: .55, color: '#a9d2e6', tinte: .55 }, pez: Labor = { alto: .8, color: '#d8e3e2', tinte: .85 }
    l.labra({ alto: -.5, linea: 5 }, marco(l, 24, 64)); l.labra({ alto: -.5, linea: 5 }, marco(l, 112, 44))
    l.recorre(74, 74, 56, (_, p) => { l.labra({ ...o, linea: 7 }, (c) => { c.moveTo(-p / 2, 8); c.bezierCurveTo(-p * .1, 8, -p * .2, -36, p * .12, -36); c.bezierCurveTo(p * .42, -36, p * .36, -10, p * .14, -14); c.moveTo(-p * .2, 8); c.quadraticCurveTo(p * .2, 10, p / 2, 8) }); l.labra(o, circulo(4, p * .38, -40)) })
    for (const [x, y, g] of [[.3, .2, -.5], [.72, .32, 2.5], [.28, .7, .5], [.72, .82, -2.6]]) l.en(l.W * x, l.H * y, g, .95, () => trucha(l, pez, { ...pez, alto: .5, color: '#b9cbd0' }, { alto: .5, color: '#a04a35' }))
    centro(l, 1, () => { for (let r = 34; r < 190; r += 30) l.labra({ alto: .5 - r / 500, color: '#a9d2e6', tinte: .5 - r / 480, linea: 5 }, (c) => { for (let i = 0; i <= 72; i++) { const a = i * .08727, q = r + Math.sin(a * 9 + r) * 1.8; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * .8) } }) })
  },
  /** Panal con abejas. */
  panal(l: Labrador) {
    const R = 31, dx = R * Math.sqrt(3), cx = l.W / 2, cy = l.H / 2
    const filas = Math.ceil(cy / R / 1.5) + 1, celdas = Math.ceil(cx / dx) + 1
    for (let f = -filas; f <= filas; f++) for (let i = -celdas; i <= celdas; i++) {
      const x = cx + (i + (f % 2 ? .5 : 0)) * dx, y = cy + f * R * 1.5, lejos = Math.hypot((x - cx) / cx, (y - cy) / cy)
      if (lejos < .5) continue
      const llena = (Math.imul(i + 31, 73) ^ Math.imul(f + 17, 41)) % 5
      l.en(x, y, 0, 1, () => { const hex = (r: number) => (c: CanvasRenderingContext2D) => { for (let k = 0; k < 6; k++) { const a = k * 1.0472 + .5236; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } c.closePath() }; const q = Math.min(1, (lejos - .45) * 2.2); l.labra({ alto: .55 * q, color: '#f0c25a', tinte: .45 * q, linea: 5 }, hex(R - 2)); if (llena < 2) l.labra({ alto: .35 * q, color: '#f6b62e', tinte: .55 * q }, hex(R - 8)) })
    }
    const ab = () => abeja(l, { alto: .9, color: '#f3c14a' }, { alto: .9, color: '#3a2413' }, { alto: .5, color: '#fff6dc', tinte: .8 })
    for (const [x, y, g, s] of [[.2, .13, 2.3, 1], [.8, .2, -2.2, .85], [.16, .83, .7, .85], [.8, .88, -.8, 1], [.62, .34, 2.8, .7], [.36, .66, -.4, .7]]) l.en(l.W * x, l.H * y, g, s, ab)
  },
  /** Muro de lajas de pizarra, como las casas de Robledillo de Gata, y una rueda de molino. */
  pizarra(l: Labrador) {
    const piedra = (x: number, y: number, w: number, h: number, n: number) => { const g = ['#68777e', '#56656c', '#7b888c', '#4c5a61'][n % 4]; l.labra({ alto: .35 + (n % 3) * .2, color: g, tinte: .75 }, (c) => { const q = (i: number) => ((n * 37 + i * 53) % 9) - 4; c.moveTo(x + 2, y + 3 + q(1) * .5); c.lineTo(x + w * .5, y + 2); c.lineTo(x + w - 2, y + 3 + q(2) * .5); c.lineTo(x + w - 3, y + h - 3); c.lineTo(x + w * .4, y + h - 2 + q(3) * .3); c.lineTo(x + 3, y + h - 3); c.closePath() }) }
    const hilada = (x0: number, y: number, largo: number, h: number, s: number) => { for (let x = x0, n = s; x < x0 + largo - 1; n++) { const w = Math.min(x0 + largo - x, 34 + ((n * n * 31 + n * 17 + s * 13) % 47)); piedra(x, y, x0 + largo - x - w < 20 ? x0 + largo - x : w, h, n + s); if (x0 + largo - x - w < 20) break; x += w } }
    for (let i = 0; i < 4; i++) { hilada(0, i * 25, l.W, 25, 3 + i * 7); hilada(0, l.H - (i + 1) * 25, l.W, 25, 11 + i * 5) }
    for (let y = 100, i = 0; y < l.H - 100.5; i++) { const h = (l.H - 200) / Math.round((l.H - 200) / 25); hilada(0, y, 96, h, 5 + i * 3); hilada(l.W - 96, y, 96, h, 8 + i * 5); y += h }
    l.labra({ alto: -.7, linea: 7 }, (c) => c.roundRect(99, 103, l.W - 198, l.H - 206, 10))
    centro(l, 1, () => molino(l, { alto: .5, color: '#7d898c', tinte: .35 }, 120))
  },
  /** Ramas de olivo entrelazadas. */
  olivar(l: Labrador) {
    const h: Labor = { alto: .7, color: '#9fb06a', tinte: .8 }, a: Labor = { alto: 1, color: '#2f2433', tinte: .9 }, t: Labor = { alto: .5, color: '#7a5a34' }
    l.labra({ alto: -.5, linea: 5 }, marco(l, 22, 64)); l.labra({ alto: -.5, linea: 5 }, marco(l, 112, 44))
    l.recorre(69, 78, 84, (i) => l.en(-42, i % 2 ? 7 : -7, Math.PI / 2 + (i % 2 ? .02 : .16), .72, () => olivo(l, h, a, t)))
    centro(l, 1, () => { for (let i = 0; i < 8; i++) l.en(0, 0, i * .7854, 1, () => l.en(-46, -122, Math.PI / 2 + .18, .76, () => olivo(l, { ...h, alto: .45, tinte: .4 }, { ...a, alto: .6, tinte: .45 }, { ...t, alto: .3, tinte: .4 }))) })
  },
  /** Noche sobre el Jálama, bordada en plata. */
  noche(l: Labrador) {
    const p: Labor = { alto: .7, color: '#dfe4f2', tinte: .9 }, s: Labor = { ...p, alto: .45, tinte: .45 }
    l.labra({ ...p, linea: 4 }, marco(l, 26, 62)); l.labra({ ...s, linea: 3 }, marco(l, 84, 34))
    l.recorre(55, 48, 62, (i) => (i % 2 ? l.labra(p, circulo(4.5)) : estrella(l, p, 20)))
    const sierra = (y: number, labor: Labor, k: number) => l.labra(labor, (c) => { c.moveTo(96, y); for (let i = 1; i <= 12; i++) { const f = i / 12; c.lineTo(96 + (l.W - 192) * f, y - (Math.exp(-(((f - .56) / .2) ** 2)) * 96 + ((i * k) % 5) * 9) * (i < 12 ? 1 : 0)) } })
    sierra(l.H - 90, { ...s, tinte: .22, alto: .25 }, 7); sierra(l.H - 90, { ...s, tinte: .45 }, 3)
    for (let i = 0; i < 34; i++) { const x = .17 + ((i * 61) % 100) / 150, y = .1 + ((i * 37) % 100) / 133; if (Math.hypot(x - .5, (y - .42) * 1.7) > .24) l.en(l.W * x, l.H * y, i, 1, () => (i % 4 ? l.labra(s, circulo(2.6)) : estrella(l, s, 12, 4))) }
    l.en(l.W / 2, l.H * .43, -.35, 1, () => { l.labra({ alto: .55, color: '#f2eccb', tinte: .7 }, (c) => { c.arc(0, 0, 92, .9, 5.38); c.quadraticCurveTo(-34, 0, 57, 72) }); for (let i = 0; i < 16; i++) l.en(0, 0, i * .3927, 1, () => l.labra({ ...s, linea: 3.4 }, (c) => { c.moveTo(0, -108); c.lineTo(0, i % 2 ? -124 : -136) })) })
  },
  /** Cuero repujado: cenefa de ondas, ramas de encina y una bellota. */
  cuero(l: Labrador) {
    const g: Labor = { alto: -.7, linea: 4 }, r: Labor = { alto: .55 }, hoyo: Labor = { alto: -.35 }
    pespunte(l, 15, 70, '#f0d8a8')
    l.labra({ ...g, linea: 6 }, marco(l, 32, 58)); l.labra(g, marco(l, 94, 30))
    l.recorre(63, 44, 44, (_, p) => { l.labra(r, (c) => { c.moveTo(-p / 2, 20); c.quadraticCurveTo(0, -44, p / 2, 20); c.quadraticCurveTo(0, -12, -p / 2, 20) }); l.labra(r, circulo(5.5, 0, 12)) })
    esquinas(l, 166, () => { l.en(0, 0, Math.PI, 1, () => encina(l, r, { alto: .8 }, { alto: .6 })) }, 1.05)
    centro(l, 1, () => {
      l.labra(hoyo, circulo(176)); l.labra({ ...g, linea: 6 }, circulo(176)); l.labra(g, circulo(154))
      for (let i = 0; i < 28; i++) l.en(0, 0, i * .2244, 1, () => l.labra({ alto: .4 }, circulo(5, 0, -165)))
      for (const s of [-1, 1]) for (const a of [.75, 1.25, 1.75]) l.en(s * 30, 10, s * a, 1.25, () => hoja(l, r, 74, 24))
      l.en(0, -20, 0, 1.7, () => bellota(l, { alto: .8 }, { alto: .6 }))
    })
  },
  /** Herbario: jara, romero y cantueso alrededor de un mortero. */
  botica(l: Labrador) {
    const v: Labor = { alto: .6, color: '#bfe0c0', tinte: .8 }, n: Labor = { alto: .9, color: '#fbf7ea' }
    l.labra({ alto: .5, color: '#e9dfbf', tinte: .8, linea: 4 }, marco(l, 22, 64)); l.labra({ alto: .5, color: '#e9dfbf', tinte: .8, linea: 3 }, marco(l, 118, 22))
    l.recorre(70, 46, 84, (i) => {
      if (i % 3 === 0) { for (const s of [-1, 1]) l.en(0, 0, s * 1.57, 1, () => hoja(l, v, 44, 12)); flor(l, n, { alto: 1, color: '#eebb3a' }, { r: 31, mancha: '#7a2338' }) }
      else if (i % 3 === 1) l.en(-38, 2, Math.PI / 2, .78, () => romero(l, v, { alto: 1, color: '#9fb4e8' }))
      else l.en(-44, 0, Math.PI / 2, .78, () => cantueso(l, v, { alto: .8, color: '#7a4a94' }, { alto: .8, color: '#c9a2dc' }))
    })
    centro(l, 1, () => { l.labra({ alto: .4, color: '#e9dfbf', tinte: .4, linea: 4 }, circulo(140)); for (let i = 0; i < 20; i++) l.en(0, 0, i * .314, 1, () => l.en(0, -140, 1.2, 1, () => hoja(l, { ...v, alto: .4, tinte: .4 }, 34, 10))); l.en(0, 4, 0, 1.35, () => mortero(l, { alto: .6, color: '#f0ead6', tinte: .55 }, { alto: .5, color: '#d9c89a', tinte: .6 })) })
  },
  /** Mantón bordado en colores, como los del traje de San Martín de Trevejo, con sus flecos. */
  manton(l: Labrador) {
    const v: Labor = { alto: .6, color: '#4f8a55' }, rojo: Labor = { alto: .85, color: '#d23a35' }, rosa: Labor = { alto: .7, color: '#f08a86' }, oro: Labor = { alto: 1, color: '#f0c04a' }, azul: Labor = { alto: .8, color: '#5a8fd0' }, crema: Labor = { alto: .8, color: '#f6ead2' }
    l.recorre(4, 70, 11, () => l.labra({ alto: .6, color: '#e9d9b6', linea: 4 }, (c) => { c.moveTo(0, 0); c.quadraticCurveTo(3, 12, 0, 24) }))
    l.labra({ alto: .7, color: '#e9d9b6', linea: 5 }, marco(l, 32, 54))
    l.recorre(84, 50, 92, (i) => {
      l.labra({ ...v, linea: 4.5 }, (c) => { c.moveTo(-47, i % 2 ? -10 : 10); c.bezierCurveTo(-20, i % 2 ? -26 : 26, 20, i % 2 ? 26 : -26, 47, i % 2 ? 10 : -10) })
      for (const s of [-1, 1]) l.en(s * 30, 0, s * 1.9, 1, () => hoja(l, v, 30, 10))
      if (i % 3 === 0) flor(l, rojo, oro, { petalos: 6, r: 29 }); else if (i % 3 === 1) flor(l, azul, oro, { r: 21 }); else flor(l, crema, oro, { petalos: 7, r: 24 })
    })
    esquinas(l, 168, () => { l.en(0, 0, Math.PI, 1, () => { for (const s of [-1, 0, 1]) { l.en(0, 20, s * 1.35, 1, () => hoja(l, v, 82, 22)) } for (const s of [-1, 1]) l.en(s * 42, 6, s * .8, .72, () => clavel(l, rosa, crema, v)); clavel(l, rojo, rosa, v) }) }, 1.02)
    centro(l, 1, () => { const s = (x: Labor): Labor => ({ ...x, alto: x.alto * .55, tinte: .5 }); for (let i = 0; i < 8; i++) l.en(0, 0, i * .7854, 1, () => { l.en(0, -56, 0, 1, () => hoja(l, s(v), 74, 20)); l.en(0, -118, 0, 1, () => flor(l, s(i % 2 ? rosa : azul), s(oro), { r: 21 })) }); flor(l, s(rojo), s(oro), { petalos: 8, r: 60 }) })
  },
  /** El camino de la gira: la sierra arriba y los diez pueblos, cada uno en su sitio, unidos por la vereda. */
  camino(l: Labrador) {
    const o: Labor = { alto: .6, color: '#f0dcae', tinte: .8 }, suave: Labor = { ...o, alto: .45, tinte: .5 }, rojo: Labor = { alto: .9, color: '#c8503a', tinte: .9 }
    l.labra({ ...o, linea: 4 }, marco(l, 24, 64)); l.labra({ ...suave, linea: 3 }, marco(l, 104, 34))
    l.recorre(64, 56, 58, (i) => (i % 2 ? l.labra(o, circulo(5)) : estrella(l, o, 17)))
    const at = ROUTE.map((id) => VILLAGES[id].at), [w, e] = [Math.min(...at.map((p) => p[0])), Math.max(...at.map((p) => p[0]))], [s, n] = [Math.min(...at.map((p) => p[1])), Math.max(...at.map((p) => p[1]))]
    const spots = at.map(([lon, lat]) => [((lon - w) / (e - w) - .5) * 400, (.5 - (lat - s) / (n - s)) * 430 + 50] as const)
    const hoja1: Labor = { alto: .6, color: '#a9c08a', tinte: .8 }, aceituna: Labor = { alto: .9, color: '#2b2433', tinte: .9 }, tallo: Labor = { alto: .5, color: '#d9c79a', tinte: .7 }
    esquinas(l, 168, () => l.en(0, 0, Math.PI, .9, () => olivo(l, hoja1, aceituna, tallo)))
    const sierra = (y: number, alto: number, tinte: number, picos: readonly number[]) => l.labra({ alto: .4, color: '#9fc3bd', tinte }, (c) => { c.moveTo(-235, y); picos.forEach((h, k) => c.lineTo(-235 + ((k + .5) * 470) / picos.length, y - h * alto)); c.lineTo(235, y); c.closePath() })
    centro(l, 1, () => {
      sierra(-215, 110, .22, [.4, .2, .75, .45, 1, .5, .7, .25, .45]); sierra(-195, 80, .42, [.2, .6, .3, .9, .35, .55, .3, .8, .2])
      spots.slice(1).forEach(([x, y], i) => { const [a, b] = spots[i], largo = Math.hypot(x - a, y - b), pasos = Math.max(1, Math.round(largo / 15)); for (let k = 1; k < pasos; k++) l.labra(suave, circulo(4, a + ((x - a) * k) / pasos, b + ((y - b) * k) / pasos)) })
      for (const [x, y] of spots) { l.labra({ alto: -.5, linea: 3 }, circulo(19, x, y)); l.labra(o, circulo(14, x, y)); l.labra(rojo, circulo(9, x, y)) }
    })
  },
  /** El toldo de un puesto: rayas y festón alrededor, y una cesta de mercado en medio. */
  toldo(l: Labrador) {
    const crema: Labor = { alto: .55, color: '#f3e6c8', tinte: .92 }, raya: Labor = { alto: .55, color: '#1f5359', tinte: .9 }, fina: Labor = { alto: .4, color: '#f3e6c8', tinte: .45 }
    l.recorre(0, 60, 44, (i, p) => { const q = p / 2 + .8; l.labra(i % 2 ? crema : raya, (c) => { c.moveTo(-q, 0); c.lineTo(q, 0); c.lineTo(q, 62); c.arc(0, 62, q, 0, Math.PI); c.closePath() }) })
    esquinas(l, 34, () => { l.labra(crema, circulo(40)); l.labra(raya, circulo(28)); flor(l, { alto: .9, color: '#f3e6c8' }, { alto: 1, color: '#e0b04a' }, { r: 24 }) })
    l.labra({ alto: .8, color: '#e0b04a', linea: 6 }, marco(l, 10, 56)); l.labra({ alto: -.45, linea: 4 }, marco(l, 104, 34))
    centro(l, 1, () => {
      for (let i = 0; i < 16; i++) l.en(0, 0, i * .3927, 1, () => l.en(0, 128, 0, 1, () => l.labra({ ...fina, linea: 4 }, (c) => c.arc(0, 0, 25, 0, Math.PI)))); l.labra({ ...fina, linea: 4 }, circulo(128))
      l.en(0, 12, 0, 1.5, () => cesta(l, { alto: .6, color: '#d9b06c', tinte: .6 }, [{ alto: .8, color: '#c8432f', tinte: .6 }, { alto: .8, color: '#e6a93a', tinte: .6 }, { alto: .8, color: '#8fae55', tinte: .6 }]))
    })
  },
  /** Mimbre trenzado, como el de las cestas que se llevan al mercado. */
  mimbre(l: Labrador) {
    const claro: Labor = { alto: .6, color: '#d8ad68', tinte: .75 }, oscuro: Labor = { alto: .45, color: '#9c6c34', tinte: .7 }, A = 50, B = 25
    for (let y = -1; y * B < l.H + B; y++) for (let x = -1; x * A < l.W + A; x++) { const cx = (x + (y % 2 ? .5 : 0)) * A, cy = y * B, lejos = Math.max(Math.abs(cx - l.W / 2) / (l.W / 2), Math.abs(cy - l.H / 2) / (l.H / 2)), k = Math.min(1, Math.max(.28, (lejos - .5) * 3)); l.en(cx, cy, 0, 1, () => { for (const d of [-6, 6]) l.labra({ ...((x + y) % 3 ? claro : oscuro), alto: .6 * k, tinte: .7 * k, linea: 9 }, (c) => { c.moveTo(-A * .44, d); c.quadraticCurveTo(0, d - 5, A * .44, d) }); l.labra({ alto: -.3 * k, linea: 3 }, (c) => { c.moveTo(-A / 2, -B / 2); c.lineTo(-A / 2, B / 2) }) }) }
    for (const m of [14, 30]) l.recorre(m, 62, 26, (_, p) => l.labra({ ...claro, alto: .9, tinte: .95, linea: 11 }, (c) => { c.moveTo(-p * .52, m === 14 ? 8 : -8); c.quadraticCurveTo(0, m === 14 ? 6 : -6, p * .52, m === 14 ? -6 : 6) }))
    centro(l, 1, () => { l.labra({ alto: -.35, linea: 5 }, circulo(150)); for (let i = 0; i < 6; i++) l.en(0, 0, i * 1.0472, 1, () => l.en(-34, -120, 1.35, .62, () => olivo(l, { alto: .55, color: '#7f8f45', tinte: .55 }, { alto: .8, color: '#3a2a33', tinte: .6 }, { alto: .4, color: '#6a4a2c', tinte: .5 }))) })
  },
} satisfies Record<FeltArt, (l: Labrador) => void>

/** El tapete entero, al tamaño que se pida. */
export const tapete = ({ color, dark, art }: Felt, ancho: number, alto: number): HTMLCanvasElement =>
  labrado({ ancho, alto, unidades: ANCHO * Math.max(1, Math.min(2.4, (ancho / alto) * 1.75)), color, borde: dark, trama: art === 'cuero' ? .05 : .085, luz: art === 'cuero' ? 1.7 : 1.35, hilo: art !== 'cuero' && art !== 'pizarra' }, DIBUJOS[art])
export const tapeteUrl = (felt: Felt, ancho: number, alto: number) => direccion(`tapete ${felt.art} ${ancho}x${alto}`, () => tapete(felt, ancho, alto), 'image/jpeg')
