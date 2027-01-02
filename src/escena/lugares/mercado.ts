import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { goodIdOf, STALL_IDS, STALLS, type GoodId, type Stall, type StallId } from '../../content/market'
import { adornos, aOtraHora, HORAS } from '../adornos'
import { Jugador } from '../jugador'
import type { Materiales } from '../materiales'
import { pieza, type Pieza } from '../piezas'
import { F, taller, type Escenario, type Taller } from '../taller'
import type { Vecino } from '../vecino'
import { plaza } from './plaza'

/**
 * La plaza un domingo de mercado. Se pasea por ella (`paseo.ts`) y también se fotografía para la lista (`npm run mercado`).
 * En cada puesto atiende su vecino y está el género que vende de verdad: un artículo nuevo sale solo, y luego se rehacen las fotos.
 */
const TOLDOS: Record<StallId, [string, string]> = { sombreros: ['#7a9a3e', '#fbf3df'], percha: ['#8a4a7a', '#fbf3df'], ropa: ['#c43a30', '#fbf3df'], forja: ['#3f6f9a', '#f4ecd8'], marcos: ['#4f8a5a', '#fbf3df'], mesa: ['#d99a2c', '#fbf3df'] }
/** Dónde está cada puesto: x, z y giro. La cámara de su foto se pone enfrente. */
export const SITIOS: Record<StallId, readonly [number, number, number]> = { sombreros: [-13.4, -6.4, .80], percha: [13.4, -6.4, -.80], ropa: [-8.6, -9.4, .42], forja: [-3.0, -10.8, .12], marcos: [3.0, -10.8, -.12], mesa: [8.6, -9.4, -.42] }
const ALTO = 1.75, W = 4.6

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
/** Dónde va una pieza en el mostrador: sitio, giro y tamaño. */
type Hueco = [[number, number, number], [number, number, number], number]
/** El sitio de cada artículo, por su orden en `STALLS`. Con uno nuevo hay que darle el suyo. */
const HUECOS: Record<StallId, (i: number, n: number) => Hueco> = {
  // Cinco delante y dos a cada lado de quien atiende.
  sombreros: (i) => (i < 5 ? [[(i - 2) * .86, ALTO + .34, .38], [.16, 0, 0], .82] : [[[-1.86, -1.04, 1.04, 1.86][i - 5], ALTO + 1.42, -.1], [.12, 0, 0], .80]),
  // Las camisas, prendidas del faldón; las chaquetas, encima.
  ropa: (i) => { const x = (i % 6 - 2.5) * .76; return i < 6 ? [[x, ALTO - .26, .92], [0, 0, 0], .235] : [[x, ALTO + 1.0, .30], [-.10, 0, 0], .245] },
  // En escalera: las joyas arriba y dos filas de emblemas.
  forja: (i) => (i < 5 ? [[(i - 2) * .84, ALTO + 1.17, .02], [-.2, 0, 0], .60] : [[((i - 5) % 5 - 2) * .84, i < 10 ? ALTO + .40 : ALTO - .52, i < 10 ? .44 : .80], [i < 10 ? -.5 : -.06, 0, 0], .60]),
  percha: (i) => (i < 5 ? [[(i - 2) * .86, ALTO - .80, .92], [0, 0, 0], 1.42] : [[(i - 7.5) * .73, ALTO + .47, .40], [-.5, 0, 0], .62]),
  marcos: (i) => { const lado = i < 2 ? -1 : 1, q = i % 2; return [[lado * (1.62 - q * .18), ALTO + (q ? .66 : 1.92), q ? .42 : -.12], [q ? -.16 : 0, -lado * .10, 0], 1] },
  mesa: (i) => ([[[-1.55, ALTO + 1.50, -.25], [0, .12, 0], 1], [[1.55, ALTO + 1.50, -.25], [0, -.12, 0], 1], [[-.60, ALTO + .46, .42], [-.35, 0, 0], .50], [[.60, ALTO + .46, .42], [-.35, 0, 0], .50], [[-1.62, ALTO + .36, .50], [-.3, .2, 0], .52], [[1.62, ALTO + .36, .50], [-.3, -.2, 0], .52]] as Hueco[])[i % 6],
}
/** Lo que adorna el puesto y no se vende. */
const ADORNO: Record<StallId, (p: Puesto, t: Taller) => void> = {
  ropa({ pon }, t) {
    // Las barras de las que cuelga la ropa.
    const palo = t.mat('#8a5a34', 'wood'); for (const [y, z] of [[ALTO + 1.12, .26], [ALTO - .12, .88]] as const) pon(new T.CylinderGeometry(.035, .035, 4.5, 8).rotateZ(Math.PI / 2), palo, 0, y, z)
  },
  sombreros({ pon }, t) { const palo = t.mat('#8a5a34', 'wood'); for (const x of [-1.86, -1.04, 1.04, 1.86]) pon(new T.CylinderGeometry(.05, .07, 1.3, 8), palo, x, ALTO + .68, -.14) },
  percha({ pon }, t) { pon(new T.BoxGeometry(4.4, .06, .92).rotateX(1.07), t.mat('#3f4f63', 'cloth'), 0, ALTO + .44, .22); pon(new T.CylinderGeometry(.035, .035, 4.5, 8).rotateZ(Math.PI / 2), t.mat('#8a5a34', 'wood'), 0, ALTO - .08, .88) },
  forja({ pon }, t) {
    const pano = t.mat('#5b2430', 'cloth'); pon(new T.BoxGeometry(4.3, .06, .86).rotateX(1.07), pano, 0, ALTO + .42, .30); pon(new T.BoxGeometry(4.3, .72, .08).rotateX(-.2), pano, 0, ALTO + 1.14, -.10); pon(new T.BoxGeometry(4.3, .86, .05), pano, 0, ALTO - .52, .74)
    // Herraduras y cencerros colgados del toldo.
    const hierro = t.mat('#5d666e'), cobre = t.mat('#b9763c')
    for (const [i, x] of [-1.7, -1.15, 1.15, 1.7].entries()) { pon(new T.CylinderGeometry(.012, .012, .5, 4), hierro, x, 4.25, .5); if (i % 2) pon(new T.TorusGeometry(.20, .055, 8, 18, 4.4).rotateZ(-.63), hierro, x, 3.82, .5); else pon(t.lathe([[.01, .30], [.10, .28], [.15, .10], [.22, -.16], [.18, -.16], [.01, .2]], 14), cobre, x, 3.80, .5) }
  },
  marcos({ pon }, t) {
    pon(new T.BoxGeometry(.9, .10, .22), t.mat('#b98a50', 'wood'), -.25, ALTO + .13, .42).rotation.y = .3
    pon(new T.CylinderGeometry(.16, .13, .30, 14), t.mat('#a8713f', 'wood'), .48, ALTO + .22, .36); for (let i = 0; i < 4; i++) pon(new T.CylinderGeometry(.018, .018, .55, 5), t.mat(['#c8432f', '#d9a437', '#5f86a6', '#5b3a22'][i]), .42 + i * .045, ALTO + .5, .34 + (i % 2) * .05).rotation.z = (1.5 - i) * .14
  },
  mesa({ pon }, t) {
    const oro = t.mat('#d9a21b'), gris = t.mat('#b9b4ab'); for (const [x, m, n] of [[-1.22, gris, 4], [-2.0, gris, 2], [1.22, oro, 3], [2.0, oro, 5]] as const) for (let i = 0; i < n; i++) pon(new T.CylinderGeometry(.15, .15, .06, 18), m, x + (i % 2) * .015, ALTO + .11 + i * .064, .46)
  },
}

/** Un puesto montado: su tenderete, quien lo atiende y cada artículo, que se puede coger. */
export interface PuestoVivo { g: T.Group; tendero: Jugador; piezas: Map<GoodId, Pieza> }
export type Mercado = Escenario & { puestos: Record<StallId, PuestoVivo>; gente: Vecino[] }

/** Monta la plaza entera con su gente y sus puestos. `fiesta`: es domingo, y hay tamboril y baile. `tarde`: cae el sol. */
export async function mercado(mats: Materiales, { fiesta = false, tarde = false } = {}): Promise<Mercado> {
  const t = taller(), a = adornos(t), { vecino } = t, GENTE = .70, puestos = {} as Record<StallId, PuestoVivo>
  plaza(t, a, false)
  await Promise.all(STALL_IDS.map(async (id) => {
    const p = tenderete(t, TOLDOS[id]), [x, z, ry] = SITIOS[id], { keeper, goods }: Stall = STALLS[id]; p.g.position.set(x, F, z); p.g.rotation.y = ry; t.group.add(p.g); ADORNO[id](p, t)
    const [j, ...piezas] = await Promise.all([Jugador.crea(keeper, mats), ...goods.map((g) => pieza(g, mats))])
    j.gaze = { x: 0, y: .02 }; j.posa(); j.dePie(); j.root.scale.setScalar(.58); j.root.position.set(0, ALTO + 1.66, -.62); p.g.add(j.root)
    piezas.forEach((q, i) => { const [en, giro, s] = HUECOS[id](i, goods.length); q.obj.position.set(...en); q.obj.rotation.set(...giro); q.obj.scale.setScalar(s); p.g.add(q.obj) })
    puestos[id] = { g: p.g, tendero: j, piezas: new Map(goods.map((g, i) => [goodIdOf(g), piezas[i]])) }
  }))
  // Más puestos alrededor: fruta, quesos, miel y aceitunas.
  a.puesto(-.1, -14.6, 0, ['#c43a30', '#fbf3df'], ['#e6a93a', '#c8332b', '#6c2f78']); a.puesto(7.4, -14.4, -.2, ['#3f7a6a', '#fbf3df'], ['#f0c04a', '#d9a055', '#8fae55'])
  a.cestos([[-6.7, -6.9, .9], [-4.9, -8.9, .8], [7.0, -7.0, .9], [11.5, -7.9, .9], [-11.4, -7.6, .9]], ['#c8332b', '#e9a23a', '#8fae55', '#6c2f78']); a.cajas([[-1.1, F, -8.7], [-1.0, F + .55, -8.75]]); a.sacos([[4.9, F, -9.0], [-11.6, F, -8.6]])
  a.banderines([[-15, 3.9, -11], [-5, 4.6, -13], [5, 4.6, -13], [15, 3.9, -11]], .6, 16)
  const gente: Parameters<typeof vecino>[] = [
    ['melena', { a: '#c8662d', b: '#3f5f6b', en: [-5.4, -11.9], mira: 1.9, gesto: 'charla', lleva: ['cesta'] }], ['boina', { a: '#5f6b45', b: '#4a3a2a', en: [-4.9, -13.0], mira: -.8, gesto: 'charla' }], ['mono', { a: '#7d9a78', b: '#7a2340', en: [5.3, -12.4], mira: -1.6, gesto: 'charla', lleva: ['cesta'] }],
    ['rizos', { a: '#4a86b8', b: '#54657a', en: [11.8, -10.6], mira: -.7, gesto: 'saluda' }], ['pan', { a: '#8c9a7a', b: '#c43a30', en: [-.2, -15.6], mira: 0, gesto: 'charla' }], ['gorra', { a: '#d9a63a', b: '#3a4a5a', en: [1.6, -12.9], mira: 2.6, gesto: 'charla' }], ['calvo', { a: '#8c3a2c', b: '#3a2f2a', en: [-10.9, -12.2], mira: .5, gesto: 'charla' }],
    ['quinto', { a: '#e07fa0', b: '#3f6b57', chico: true, en: [-1.9, -13.2], mira: .6, gesto: 'baila' }], ['quinta', { a: '#f0c64a', b: '#4a86b8', chico: true, en: [9.9, -12.6], mira: -.5, gesto: 'baila' }], ['gato', { a: '#8a6a4a', escala: .8, en: [1.5, -8.0], mira: .8 }],
    ['melena', { a: '#4f7a52', b: '#c43a30', en: [-5.3, -7.5], mira: 2.9, gesto: 'charla', lleva: ['cesta'] }], ['boina', { a: '#7a5636', b: '#33404a', en: [.35, -9.3], mira: -2.4, gesto: 'charla' }], ['mono', { a: '#8a6aa6', b: '#54657a', en: [5.35, -7.7], mira: -2.8, gesto: 'charla', lleva: ['cesta'] }],
  ]
  // Quienes pasean se paran delante de los puestos y siguen.
  const mira = 3.14, pasean: typeof gente = [
    ['gorra', { a: '#4a6a8a', b: '#5b4632', en: [-9.2, -4.9], paso: .95, lleva: ['cesta'], plan: [{ ir: [-5.9, -6.2] }, { espera: 4, mira, gesto: 'charla' }, { ir: [.1, -6.5] }, { espera: 5, mira }, { ir: [9.4, -5.0] }, { espera: 3, mira: 2.4, gesto: 'charla' }, { ir: [-9.2, -4.9] }, { espera: 2 }] }],
    ['rizos', { a: '#c23f3a', b: '#3f5f6b', en: [8.4, -4.4], paso: .85, lleva: ['cesta'], plan: [{ ir: [5.9, -6.1] }, { espera: 5, mira }, { ir: [-9.6, -4.2] }, { espera: 4, mira: -2.4, gesto: 'charla' }, { ir: [8.4, -4.4] }, { espera: 3, gesto: 'charla' }] }],
    ['quinto', { a: '#e9b13a', b: '#3f7a8a', chico: true, en: [3, -5.6], paso: 1.6, plan: [{ ir: [-9.5, -5.8] }, { espera: 1.5, gesto: 'baila' }, { ir: [-3, -4.9] }, { espera: 2.5, gesto: 'saluda', mira: 0 }, { ir: [10, -5.4] }, { espera: 2, gesto: 'baila' }] }],
  ]
  const fila: typeof gente = fiesta ? [
    ['pelo', { a: '#8c2f3a', b: '#33404a', en: [0, -7.5], mira: 0, gesto: 'toca', lleva: ['flauta', 'tamboril', 'baqueta'] }], ['quinta', { a: '#f4eede', b: '#c43a30', en: [-1.5, -6.4], mira: .6, gesto: 'baila' }], ['quinto', { a: '#f4eede', b: '#3f6b57', en: [1.5, -6.3], mira: -.6, gesto: 'baila' }],
  ] : []
  const todos = [...gente, ...pasean, ...fila].map(([tipo, o]) => vecino(tipo, { escala: GENTE, ...o }))
  t.nubes([[-14, 8.5, 9], [4, 10, 11], [17, 8, 8]]); t.aves(4, 6.5); t.ambiente([], { borde: .28 })
  const e = t.cierra({ cielo: '#dcecff', suelo: '#c4a878', h: 1.12, sol: '#ffedc8', k: 2.5, pos: [-5, 10, 8], contra: '#ffcf8a', env: .6, fondo: '#cfe0e6', niebla: '#eadfc4' })
  return { ...(tarde ? aOtraHora(e, t, HORAS.tarde) : e), puestos, gente: todos }
}
