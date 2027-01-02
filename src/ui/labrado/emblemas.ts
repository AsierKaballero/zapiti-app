import type { Emblem, EmblemArt } from '../../content/prizes'
import { abeja, bellota, circulo, estrella, flor, herradura, hoja, molino, olivo, perrita, racimo, trucha } from './motivos'
import { direccion, labrado, type Labor, type Labrador } from './relieve'

const R = 100
const de = (color: string, alto = .85): Labor => ({ alto, color })

/** Lo que lleva cada emblema sobre el esmalte. Añadir uno pide su dibujo aquí. */
const DIBUJOS = {
  olivo: (l) => l.en(-34, 48, .62, .98, () => olivo(l, de('#6f8f3e', .7), de('#33243a', 1), de('#7a5a34', .6))),
  bellota: (l) => { for (const s of [-1, 1]) for (const a of [.9, 1.5]) l.en(s * 6, -14, s * a, 1, () => hoja(l, de('#a9bd6a', .6), 58, 19)); l.en(0, -14, 0, 1.25, () => bellota(l, de('#d08a42'), de('#7a4e28', .7))) },
  jara: (l) => flor(l, de('#fdf9ec'), de('#eebb3a', 1), { r: 62, mancha: '#8a2a40' }),
  trucha: (l) => { l.en(6, -4, -.3, .92, () => trucha(l, de('#e6eeea'), de('#a9c6cc', .6), de('#b04a35', .5))); for (const y of [40, 53]) l.labra({ ...de('#bfe0ea', .5), linea: 5 }, (c) => { c.moveTo(-34 + (y - 40), y); for (let i = 0; i < 3; i++) c.quadraticCurveTo(-24 + i * 22 + (y - 40) * .4, y + (i % 2 ? 8 : -8), -12 + i * 22 + (y - 40) * .2, y) }) },
  abeja: (l) => l.en(0, -2, .25, 1.5, () => abeja(l, de('#e9a92c'), de('#3a2413'), de('#ffffff', .5))),
  herradura: (l) => l.en(0, 4, 0, 1.2, () => herradura(l, de('#d9dee2'), de('#4b535a', -.3))),
  uva: (l) => l.en(0, 4, 0, 1.2, () => racimo(l, de('#7a2f6a'), de('#6f8f3e', .6))),
  molino: (l) => molino(l, de('#d6d0c4'), 60),
  perrita: (l) => l.en(3, 4, 0, 1.04, () => perrita(l, de('#f0a868'), de('#7c2f2a', .1))),
  estrella: (l) => { l.en(0, 0, 0, 1, () => estrella(l, de('#f4cf5c'), 66)); l.labra(de('#fff3c4', 1), circulo(9)); for (let i = 0; i < 8; i++) l.labra(de('#dfe4f2', .8), circulo(3.4, Math.cos(i * .785 + .39) * 56, Math.sin(i * .785 + .39) * 56)) },
} satisfies Record<EmblemArt, (l: Labrador) => void>

/** Medalla redonda: cordoncillo de metal y esmalte. */
function emblema({ color, rim, art }: Emblem, lado: number): HTMLCanvasElement {
  const c = labrado({ ancho: lado, alto: lado, unidades: 2 * R, color: rim, borde: rim, trama: .02, luz: 1.5 }, (l) => l.en(R, R, 0, 1, () => {
    l.labra({ alto: .6 }, circulo(R * .97)); l.labra({ alto: -.25, color }, circulo(R * .80)); DIBUJOS[art](l)
    for (let i = 0; i < 36; i++) l.en(0, 0, i * .17453, 1, () => l.labra({ alto: 1 }, circulo(R * .045, 0, -R * .885)))
    l.labra({ alto: .1, color: '#2a1710', tinte: .75, linea: R * .035 }, circulo(R * .975))
  }))
  const x = c.getContext('2d')!
  x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.arc(lado / 2, lado / 2, lado / 2 - .5, 0, 6.2832); x.fill()
  return c
}
export const emblemaUrl = (e: Emblem, lado = 192) => direccion(`emblema ${e.art} ${lado}`, () => emblema(e, lado))
