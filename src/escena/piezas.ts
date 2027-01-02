import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { findGood, goodIdOf, type Good } from '../content/market'
import { prizeOf, type Back, type Chinos, type Emblem, type Felt, type Frame, type Slot } from '../content/prizes'
import type { Outfit } from '../content/wardrobe'
import { chinoUrl } from '../ui/labrado/chinos'
import { emblemaUrl } from '../ui/labrado/emblemas'
import { marcoUrl } from '../ui/labrado/marcos'
import { reversoUrl } from '../ui/labrado/reversos'
import { tapeteUrl } from '../ui/labrado/tapetes'
import { Jugador } from './jugador'
import { sombreroDe } from './atuendo'
import { cargaModelo, conColor } from './malla'
import { outline, softRamp, type Materiales } from './materiales'

/** Un artículo en 3D, mirando hacia delante. `alto` y `ancho`: lo que ocupa a tamaño natural, para encuadrarlo en la mano. */
export interface Pieza { obj: T.Object3D; alto: number; ancho: number; /** El hueco del retrato, en los marcos. */ retrato?: T.Mesh<T.PlaneGeometry, T.MeshLambertMaterial>; /** Cambia el dibujo por otro más fino, para verlo de cerca. */ afina?: () => Promise<void> }

const tinta = outline(.018)
const liso = (color: string) => new T.MeshToonMaterial({ color, gradientMap: softRamp })
export async function estampa(src: string): Promise<T.Texture> {
  const t = await new T.TextureLoader().loadAsync(src); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t
}
const lamina = (map: T.Texture, g: T.BufferGeometry) => new T.Mesh(g, new T.MeshLambertMaterial({ map, transparent: true, alphaTest: .3, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .10 }))
const sombra = <M extends T.Mesh>(m: M): M => { m.castShadow = true; return m }

/** Copia con los atributos en decimales: los modelos los traen comprimidos de varias formas y así se pueden girar y unir. */
function enDecimales(g: T.BufferGeometry): T.BufferGeometry {
  const c = new T.BufferGeometry(); c.setIndex(g.index)
  for (const [n, a] of Object.entries(g.attributes)) { const v = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) v[i * a.itemSize + k] = a.getComponent(i, k); c.setAttribute(n, new T.BufferAttribute(v, a.itemSize)) }
  return c
}
/** Une lo que no se mueve en una malla por material, para dibujarlo de pocas veces. Va bajo el toldo: no da sombra. */
function funde(root: T.Object3D): T.Group {
  const por = new Map<string, { m: T.Material; gs: T.BufferGeometry[] }>(), g = new T.Group(); root.updateMatrixWorld(true)
  const mira = (o: T.Object3D) => {
    if (!o.visible) return
    if (o instanceof T.Mesh) {
      const m = o.material as T.Material, l = enDecimales(o.geometry as T.BufferGeometry).applyMatrix4(o.matrixWorld); const k = `${m.uuid} ${!!l.index} ${Object.keys(l.attributes).sort().join()}`, grupo = por.get(k)
      if (grupo) grupo.gs.push(l); else por.set(k, { m, gs: [l] })
    }
    o.children.forEach(mira)
  }
  mira(root); for (const { m, gs } of por.values()) { const o = new T.Mesh(mergeGeometries(gs), m); o.receiveShadow = true; g.add(o) }
  return g
}

/** Un disco con relieve por las dos caras: medallas y fichas. */
async function disco(url: (lado?: number) => string, canto: string): Promise<Pieza> {
  const g = new T.Group(), map = await estampa(url()), caras: ReturnType<typeof lamina>[] = [], cuerpo = sombra(new T.Mesh(new T.CylinderGeometry(.485, .485, .09, 40).rotateX(Math.PI / 2), liso(canto)))
  cuerpo.add(new T.Mesh(cuerpo.geometry, tinta)); g.add(cuerpo)
  for (const s of [0, Math.PI]) { const c = lamina(map, new T.PlaneGeometry(1, 1)); c.rotation.y = s; c.position.z = s ? -.05 : .05; g.add(c); caras.push(c) }
  const afina = async () => { const fina = await estampa(url(400)); for (const { material: m } of caras) { m.map = m.emissiveMap = fina } }
  return { obj: g, alto: 1, ancho: 1, afina }
}

/** Una prenda sola, centrada y de tamaño uno por su lado mayor. Los pendientes se juntan, que en la cabeza van muy separados. */
async function prenda(nombre: string, empiezan: RegExp, mats: Materiales): Promise<Pieza> {
  const m = await cargaModelo<{ paja?: number }>(nombre), g = new T.Group(), todas = Object.keys(m.piezas).filter((n) => empiezan.test(n)), solas = todas.every((n) => n.startsWith('joya'))
  for (const n of todas) {
    const geo = enDecimales(conColor(m, n)), p = geo.attributes.position
    if (n.startsWith('joya')) for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * (solas ? .62 : .35))
    const o = new T.Mesh(geo, n === 'hat0' && m.meta.paja ? mats.straw : mats.cloth); o.add(new T.Mesh(geo, mats.inkThin)); g.add(o)
  }
  const caja = new T.Box3().setFromObject(g), c = caja.getCenter(new T.Vector3()), l = caja.getSize(new T.Vector3()), k = 1 / Math.max(l.x, l.y)
  g.position.copy(c).multiplyScalar(-k); g.scale.setScalar(k); const fuera = new T.Group(); fuera.add(g); return { obj: funde(fuera), alto: l.y * k, ancho: l.x * k }
}
/** Lo del torso, con sus mangas, como colgado. */
async function colgada(ropa: Outfit, mats: Materiales): Promise<Pieza> { const j = await Jugador.crea('ovidio', mats, { ropa }); j.percha(mats); return { obj: funde(j.root), alto: 3, ancho: 3 } }

const HACE: Partial<Record<Slot, (id: string, mats: Materiales) => Promise<Pieza>>> = {
  async outfit(id, mats) { const j = await Jugador.crea('ovidio', mats, { ropa: { outfit: id } }); j.maniqui(mats); return { obj: funde(j.root), alto: 5, ancho: 3.4 } },
  hat: (id, mats) => prenda(sombreroDe(id), /^hat/, mats), shirt: (id, mats) => colgada({ shirt: id }, mats), jacket: (id, mats) => colgada({ shirt: 'blanca', jacket: id }, mats),
  trousers: (id, mats) => prenda(`prenda-trousers-${id}`, /^legs/, mats), accessory: (id, mats) => prenda(`prenda-accessory-${id}`, /^accessory/, mats), jewel: (id, mats) => prenda(`prenda-jewel-${id}`, /^(jewel|joya)/, mats),
  emblem: (id) => { const e = prizeOf('emblem', id as never) as Emblem; return disco((lado) => emblemaUrl(e, lado), e.rim) },
  chinos: (id) => { const c = prizeOf('chinos', id as never) as Chinos; return disco((lado) => chinoUrl(c, lado), c.edge) },
  async frame(id) {
    const g = new T.Group(), { art } = prizeOf('frame', id as never) as Frame, m = lamina(await estampa(marcoUrl(art!)), new T.PlaneGeometry(1.02, 1.08))
    const retrato = new T.Mesh(new T.PlaneGeometry(.82, .88), new T.MeshLambertMaterial({ color: '#e9dcc2' })), tabla = sombra(new T.Mesh(new T.BoxGeometry(.98, 1.04, .06), liso('#7a4a2a')))
    m.position.z = .012; tabla.position.z = -.045; tabla.add(new T.Mesh(tabla.geometry, tinta)); g.add(tabla, retrato, m); return { obj: g, alto: 1.08, ancho: 1.02, retrato }
  },
  async felt(id) {
    // Cuelga con un poco de vuelo.
    const geo = new T.PlaneGeometry(1.15, 1.92, 14, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * .025); geo.computeVertexNormals()
    const g = new T.Group(); g.add(sombra(lamina(await estampa(tapeteUrl(prizeOf('felt', id as never) as Felt, 360, 600)), geo))); return { obj: g, alto: 1.92, ancho: 1.15 }
  },
  async back(id) {
    const g = new T.Group(), map = await estampa(reversoUrl(prizeOf('back', id as never) as Back)), geo = new T.PlaneGeometry(1, 1.54)
    for (let k = 0; k < 4; k++) { const c = lamina(map, geo), u = k - 1.5; c.position.set(u * .34, -Math.abs(u) * .06, k * .024); c.rotation.z = -u * .17; g.add(c) }
    return { obj: g, alto: 1.75, ancho: 2.3 }
  },
}
/** Fabrica un artículo. Cada sitio (`slot`) que se venda necesita su forma en `HACE`. */
export function pieza(good: Good, mats: Materiales): Promise<Pieza> {
  const hace = HACE[good.slot]
  if (!hace || !findGood(goodIdOf(good))) throw new Error(`Sin forma en 3D: ${goodIdOf(good)}`)
  return hace(good.id, mats)
}
