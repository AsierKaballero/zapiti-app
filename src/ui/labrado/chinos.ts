import type { Chinos, CoinArt } from '../../content/prizes'
import { abeja, bellota, castana, circulo, encina, herradura, hoja, molino, olivo, perrita, racimo, trucha } from './motivos'
import { direccion, labrado, type Labor, type Labrador } from './relieve'

const R = 100
const alto: Labor = { alto: .9 }, medio: Labor = { alto: .65 }

const DIBUJOS = {
  uva: (l) => l.en(0, 4, 0, 1.12, () => racimo(l, alto, medio)),
  olivo: (l) => l.en(-34, 46, .62, .95, () => olivo(l, medio, alto, medio)),
  encina: (l) => l.en(0, 12, 0, .92, () => encina(l, medio, alto, medio)),
  castana: (l) => { for (const s of [-1, 1]) l.en(0, 30, s * 1.2, 1, () => hoja(l, medio, 74, 20)); l.en(0, 2, 0, 1, () => castana(l, alto, { alto: .55, color: '#e7c193', tinte: .8 })) },
  trucha: (l) => { l.en(5, -6, -.3, .92, () => trucha(l, alto, medio, { alto: .3 })); for (const y of [38, 52]) l.labra({ ...medio, linea: 5 }, (c) => { c.moveTo(-40 + (y - 38), y); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-30 + i * 20 + (y - 38) * (1 - i / 2), y + (i % 2 ? 7 : -7), -20 + i * 20 + (y - 38) * (1 - i * .6), y) }) },
  herradura: (l) => { l.en(0, 4, 0, 1.15, () => herradura(l, alto, { alto: -.4 })); l.en(0, -10, 0, .5, () => bellota(l, alto, medio)) },
  molino: (l) => molino(l, alto, 62),
  abeja: (l) => { for (let i = 0; i < 6; i++) l.en(0, 0, i * 1.0472, 1, () => l.labra({ alto: .5, linea: 4 }, (c) => { for (let k = 0; k <= 6; k++) { const a = k * 1.0472 + .5236; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * 20, -52 + Math.sin(a) * 20) } })); l.en(0, -2, .3, 1.15, () => abeja(l, alto, { alto: -.1 }, { alto: .6 })) },
  perrita: (l) => l.en(3, 4, 0, 1.02, () => perrita(l, { ...alto, color: '#f6c492', tinte: .85 }, { alto: 0, color: '#6a3313' })),
} satisfies Record<CoinArt, (l: Labrador) => void>

/** Un chino de `lado` × `lado`, redondo, con el borde levantado y su gráfila. */
export function chino({ color, edge, art }: Chinos, lado: number): HTMLCanvasElement {
  const c = labrado({ ancho: lado, alto: lado, unidades: 2 * R, color, borde: color, trama: .03, luz: 1.5 }, (l) => l.en(R, R, 0, 1, () => {
    l.labra({ alto: -.15 }, circulo(R * .8)); l.labra({ alto: .8, linea: R * .1 }, circulo(R * .89))
    for (let i = 0; i < 40; i++) l.en(0, 0, i * .15708, 1, () => l.labra({ alto: .6 }, circulo(R * .028, 0, -R * .76)))
    DIBUJOS[art](l)
    l.labra({ alto: 0, color: edge, linea: R * .05 }, circulo(R * .965))
  }))
  const x = c.getContext('2d')!
  x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.arc(lado / 2, lado / 2, lado / 2 - .5, 0, 6.2832); x.fill()
  return c
}
/** La pirrita: una perra de cobre, la moneda del mercado. */
const PIRRITA: Chinos = { color: '#c8763c', edge: '#6a3313', art: 'perrita' }
export const pirritaUrl = () => chinoUrl(PIRRITA)
export const chinoUrl = (look: Chinos, lado = 144) => direccion(`chino ${look.art} ${lado}`, () => chino(look, lado))
