import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { STALLS, type StallId } from '../../content/market'
import { PRIZES, type Back, type Emblem, type Felt, type FrameArt } from '../../content/prizes'
import { emblemaUrl } from '../../ui/labrado/emblemas'
import { marcoUrl } from '../../ui/labrado/marcos'
import { reversoUrl } from '../../ui/labrado/reversos'
import { tapeteUrl } from '../../ui/labrado/tapetes'
import { adornos } from '../adornos'
import { Jugador } from '../jugador'
import type { Materiales } from '../materiales'
import { F, taller, type Escenario, type Taller } from '../taller'
import { plaza } from './plaza'

/**
 * La plaza un domingo de mercado. No se juega en ella: se fotografía para la pantalla del mercado (`npm run mercado`).
 * En cada puesto atiende su vecino y se ve el género que vende de verdad: al añadir un artículo basta con rehacer las fotos.
 */
const TOLDOS: Record<StallId, [string, string]> = { ropa: ['#c43a30', '#fbf3df'], forja: ['#3f6f9a', '#f4ecd8'], marcos: ['#4f8a5a', '#fbf3df'], mesa: ['#d99a2c', '#fbf3df'] }
/** Dónde está cada puesto: x, z y giro. La cámara de su foto se pone enfrente. */
export const SITIOS: Record<StallId, readonly [number, number, number]> = { ropa: [-8.6, -9.4, .42], forja: [-3.0, -10.8, .12], marcos: [3.0, -10.8, -.12], mesa: [8.6, -9.4, -.42] }
const ALTO = 1.75, W = 4.6

/** Una imagen del género, como textura. */
async function estampa(src: string): Promise<T.Texture> {
  const t = await new T.TextureLoader().loadAsync(src); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t
}
const cartel = (map: T.Texture, w: number, h: number) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map, transparent: true, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .10 }))

/** El tenderete: mostrador con faldón, postes y toldo de rayas con festón. */
function tenderete(t: Taller, [c1, c2]: [string, string]) {
  const g = new T.Group(), palo = t.mat(0x8a5a34, 'wood')
  const pon = (geo: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.add(new T.Mesh(geo, t.inkM)); g.add(o); return o }
  pon(new T.BoxGeometry(W, .14, 1.5), palo, 0, ALTO, 0); pon(new T.BoxGeometry(W - .1, ALTO - .15, .08), t.mat(c2, 'cloth'), 0, ALTO / 2, .66)
  pon(mergeGeometries([-2, -1, 0, 1, 2].map((i) => new T.BoxGeometry(.42, ALTO - .15, .10).translate(i * .95, 0, 0)))!, t.mat(c1, 'cloth'), 0, ALTO / 2, .67)
  pon(mergeGeometries([-1, 1].flatMap((a) => [-.95, .95].map((c) => new T.CylinderGeometry(.065, .075, 5, 8).translate(a * (W / 2 - .08), 2.5, c))))!, palo)
  const n = 10, a = W / n + .03, tira = (par: number) => mergeGeometries(Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === par).flatMap((i) => { const x = (i - (n - 1) / 2) * (W / n); return [new T.BoxGeometry(a, .07, 2.7).rotateX(.24).translate(x, 5.0, .1), new T.BoxGeometry(a, .22, .05).translate(x, 4.58, 1.42), new T.CylinderGeometry(a / 2, a / 2, .05, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(x, 4.47, 1.42)] }))!
  pon(tira(0), t.mat(c1, 'cloth')); pon(tira(1), t.mat(c2, 'cloth'))
  return { g, pon, palo }
}

type Puesto = ReturnType<typeof tenderete>
/** El género de cada puesto sobre su mostrador. */
const GENERO: Record<StallId, (p: Puesto, t: Taller, mats: Materiales) => Promise<void>> = {
  async ropa({ g, pon }, t, mats) {
    // Dos maniquíes con la ropa que se vende y, en el mostrador, sombreros y telas dobladas.
    const ids = STALLS.ropa.goods.map((x) => x.id)
    for (const [i, x] of [[0, -1.5], [1, 1.5]] as const) {
      const j = await Jugador.crea('ovidio', mats, { atuendo: ids[i] }); j.maniqui(mats)
      j.root.scale.setScalar(.50); j.root.position.set(x, ALTO + 1.72, -.5); j.root.rotation.y = -x * .12; g.add(j.root)
    }
    const telas = ['#c8432f', '#5f86a6', '#e0a93a', '#f3ead4', '#4f7a52', '#7a2340']
    for (const [x, z, n] of [[-.62, .28, 4], [.05, .36, 3], [.7, .26, 5]] as const) for (let i = 0; i < n; i++) pon(new T.BoxGeometry(.56, .10, .44), t.mat(telas[(i * 2 + n) % 6], 'cloth'), x, ALTO + .13 + i * .108, z).rotation.y = (i % 2 - .5) * .12
  },
  async forja({ g, pon }, t) {
    const todos = Object.values(PRIZES.emblem) as Emblem[], fondo = t.mat('#5b2430', 'cloth')
    pon(new T.BoxGeometry(3.6, .06, 1.0).rotateX(.55), fondo, 0, ALTO + .36, .22)
    for (const [i, e] of todos.entries()) { const m = cartel(await estampa(emblemaUrl(e)), .56, .56); m.position.set((i % 5 - 2) * .68, ALTO + .60 - Math.floor(i / 5) * .36, .04 + Math.floor(i / 5) * .56); m.rotation.x = -1.02; g.add(m) }
    // Herraduras y cencerros colgados del toldo.
    const hierro = t.mat('#5d666e'), cobre = t.mat('#b9763c')
    for (const [i, x] of [-1.7, -1.15, 1.15, 1.7].entries()) { pon(new T.CylinderGeometry(.012, .012, .5, 4), hierro, x, 4.25, .5); if (i % 2) pon(new T.TorusGeometry(.20, .055, 8, 18, 4.4).rotateZ(-.63), hierro, x, 3.82, .5); else pon(t.lathe([[.01, .30], [.10, .28], [.15, .10], [.22, -.16], [.18, -.16], [.01, .2]], 14), cobre, x, 3.80, .5) }
  },
  async marcos({ g, pon }, t) {
    const artes = Object.values(PRIZES.frame).flatMap((f) => ('art' in f && f.art ? [f.art as FrameArt] : []))
    for (const [i, art] of artes.entries()) { const m = cartel(await estampa(marcoUrl(art)), 1.02, 1.08); const lado = i < 2 ? -1 : 1, q = i % 2; m.position.set(lado * (1.62 - q * .18), ALTO + (q ? .66 : 1.92), q ? .38 : -.15); m.rotation.set(q ? -.16 : 0, -lado * .10, 0); g.add(m); const f = new T.Mesh(new T.PlaneGeometry(.80, .84), t.mat('#e9dcc2')); f.position.copy(m.position); f.rotation.copy(m.rotation); f.translateZ(-.02); g.add(f) }
    pon(new T.BoxGeometry(.9, .10, .22), t.mat('#b98a50', 'wood'), -.25, ALTO + .13, .42).rotation.y = .3
    pon(new T.CylinderGeometry(.16, .13, .30, 14), t.mat('#a8713f', 'wood'), .48, ALTO + .22, .36); for (let i = 0; i < 4; i++) pon(new T.CylinderGeometry(.018, .018, .55, 5), t.mat(['#c8432f', '#d9a437', '#5f86a6', '#5b3a22'][i]), .42 + i * .045, ALTO + .5, .34 + (i % 2) * .05).rotation.z = (1.5 - i) * .14
  },
  async mesa({ g, pon }, t) {
    for (const [i, id] of (['toldo', 'mimbre'] as const).entries()) { const m = cartel(await estampa(tapeteUrl(PRIZES.felt[id] as Felt, 360, 600)), 1.15, 1.92); m.position.set(i ? 1.55 : -1.55, ALTO + 1.50, -.25); m.rotation.y = i ? -.12 : .12; g.add(m) }
    for (const [i, id] of (['claveles', 'trucha'] as const).entries()) for (let k = 0; k < 4; k++) { const m = cartel(await estampa(reversoUrl(PRIZES.back[id] as Back)), .50, .77); m.position.set((i ? .62 : -.62) + (k - 1.5) * .17, ALTO + .46 - Math.abs(k - 1.5) * .03, .40 + k * .012); m.rotation.set(-.35, 0, (1.5 - k) * .17); g.add(m) }
    const oro = t.mat('#d9a21b'), gris = t.mat('#b9b4ab'); for (const [x, m, n] of [[-1.55, oro, 6], [-1.2, gris, 4], [1.25, gris, 3], [1.62, oro, 7]] as const) for (let i = 0; i < n; i++) pon(new T.CylinderGeometry(.15, .15, .06, 18), m, x + (i % 2) * .015, ALTO + .11 + i * .064, .42)
  },
}

/** Monta la plaza entera con su gente y sus puestos. */
export async function mercado(mats: Materiales): Promise<Escenario> {
  const t = taller(), a = adornos(t), { vecino } = t, GENTE = .70
  plaza(t, a, false)
  for (const id of Object.keys(STALLS) as StallId[]) {
    const p = tenderete(t, TOLDOS[id]), [x, z, ry] = SITIOS[id]; p.g.position.set(x, F, z); p.g.rotation.y = ry; t.group.add(p.g); await GENERO[id](p, t, mats)
    const j = await Jugador.crea(STALLS[id].keeper, mats); j.sinPiernas(); j.gaze = { x: 0, y: .02 }; j.posa(); j.root.scale.setScalar(.58); j.root.position.set(0, ALTO + 1.66, -.62); p.g.add(j.root)
  }
  // Más puestos alrededor: fruta, quesos, miel y aceitunas.
  a.puesto(-13.2, -6.2, 1.1, ['#7a9a3e', '#fbf3df'], ['#c8332b', '#e9a23a', '#8fae55']); a.puesto(13.2, -6.2, -1.1, ['#8a4a7a', '#fbf3df'], ['#e9d9b8', '#d9a437', '#5f6b2f'])
  a.puesto(-.1, -14.6, 0, ['#c43a30', '#fbf3df'], ['#e6a93a', '#c8332b', '#6c2f78']); a.puesto(7.4, -14.4, -.2, ['#3f7a6a', '#fbf3df'], ['#f0c04a', '#d9a055', '#8fae55'])
  a.cestos([[-6.7, -6.9, .9], [-4.9, -8.9, .8], [7.0, -7.0, .9], [11.5, -7.9, .9], [-11.4, -7.6, .9]], ['#c8332b', '#e9a23a', '#8fae55', '#6c2f78']); a.cajas([[-1.1, F, -8.7], [-1.0, F + .55, -8.75]]); a.sacos([[4.9, F, -9.0], [-11.6, F, -8.6]])
  a.banderines([[-15, 3.9, -11], [-5, 4.6, -13], [5, 4.6, -13], [15, 3.9, -11]], .6, 16)
  const gente: Parameters<typeof vecino>[] = [
    ['melena', { a: '#c8662d', b: '#3f5f6b', en: [-5.4, -11.9], mira: 1.9, gesto: 'charla', lleva: ['cesta'] }], ['boina', { a: '#5f6b45', b: '#4a3a2a', en: [-4.9, -13.0], mira: -.8, gesto: 'charla' }], ['mono', { a: '#7d9a78', b: '#7a2340', en: [5.3, -12.4], mira: -1.6, gesto: 'charla', lleva: ['cesta'] }],
    ['rizos', { a: '#4a86b8', b: '#54657a', en: [11.8, -10.6], mira: -.7, gesto: 'saluda' }], ['pan', { a: '#8c9a7a', b: '#c43a30', en: [-.2, -15.6], mira: 0, gesto: 'charla' }], ['gorra', { a: '#d9a63a', b: '#3a4a5a', en: [1.6, -12.9], mira: 2.6, gesto: 'charla' }], ['calvo', { a: '#8c3a2c', b: '#3a2f2a', en: [-10.9, -12.2], mira: .5, gesto: 'charla' }],
    ['quinto', { a: '#e07fa0', b: '#3f6b57', chico: true, en: [-1.9, -13.2], mira: .6, gesto: 'baila' }], ['quinta', { a: '#f0c64a', b: '#4a86b8', chico: true, en: [9.9, -12.6], mira: -.5, gesto: 'baila' }], ['gato', { a: '#8a6a4a', escala: .8, en: [1.5, -8.0], mira: .8 }],
    ['melena', { a: '#4f7a52', b: '#c43a30', en: [-5.3, -7.5], mira: 2.9, gesto: 'charla', lleva: ['cesta'] }], ['boina', { a: '#7a5636', b: '#33404a', en: [.35, -9.3], mira: -2.4, gesto: 'charla' }], ['mono', { a: '#8a6aa6', b: '#54657a', en: [5.35, -7.7], mira: -2.8, gesto: 'charla', lleva: ['cesta'] }],
  ]
  for (const [tipo, o] of gente) vecino(tipo, { escala: o?.chico ? .62 : GENTE, ...o })
  t.nubes([[-14, 8.5, 9], [4, 10, 11], [17, 8, 8]]); t.aves(4, 6.5); t.ambiente([], { borde: .28 })
  return t.cierra({ cielo: '#dcecff', suelo: '#c4a878', h: 1.12, sol: '#ffedc8', k: 2.5, pos: [-5, 10, 8], contra: '#ffcf8a', env: .6, fondo: '#cfe0e6', niebla: '#eadfc4' })
}
