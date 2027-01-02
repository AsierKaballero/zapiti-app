import { BEARDS, BROWS, BUILDS, COLORS, EARS, EYES, FACES, FRINGES, GLASSES, HAIRS, IRISES, LASHES, LIPS, MARKS, MOUTHS, NOSES, SKINS, STREAKS, type Traits } from '../profile/traits'
import { cuerpoDe, ensancha } from './atuendo'
import { boca, ceja, cuencas, lunar, molde, moldea, nariz, orejas, paso, pecas, superficie, type Puntos, type RGB } from './cara'
import { cargaModelo, mueve, type Modelo, type Pieza } from './malla'

/** Lo que se coge prestado de otro modelo con cada rasgo y cómo se llama al ponerlo. */
const PIEZAS = { hair: { hair: 'hair' }, fringe: { hair: 'fringe' }, beard: { must: 'must', beard: 'beard' }, glasses: { glasses: 'glasses' } } as const
/** Lo que se dibuja como pelo. Las cejas van aparte porque se mueven. */
export const PELO = ['hair', 'fringe', 'must', 'beard']
/** Centro del cráneo, común a todos: las cabezas solo cambian de medida. */
const CRANEO = [0, .18, -.03]
/** Media anchura del cráneo del maniquí. */
const ANCHO = .87

const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB
const luz = (r: number, g: number, b: number) => r * .3 + g * .59 + b * .11

/** Color central de una pieza, sin que lo muevan los brillos ni las sombras. */
function medio({ n, C }: Pieza): RGB {
  return [0, 1, 2].map((e) => Array.from({ length: n }, (_, i) => C[i * 4 + e]).sort((a, b) => a - b)[n >> 1]) as RGB
}
function pinta(p: Pieza, f: (c: RGB) => RGB): Pieza {
  const C = p.C.slice()
  for (let i = 0; i < p.n; i++) { const c = f([C[i * 4], C[i * 4 + 1], C[i * 4 + 2]]); for (let e = 0; e < 3; e++) C[i * 4 + e] = Math.min(255, Math.max(0, Math.round(c[e]))) }
  return { ...p, C }
}
/** El pelo cambia de color y conserva sus mechones, también al pasar de oscuro a claro. */
function tine(p: Pieza, color: RGB): Pieza {
  const base = luz(...medio(p))
  return pinta(p, (c) => { const k = Math.min(1.35, Math.max(.62, 1 + (luz(...c) - base) / (base + 60))); return color.map((x) => x * k) as RGB })
}

/** Mechones de otro color, o solo las puntas. */
function mechas(p: Pieza, color: RGB, puntas: boolean): Pieza {
  const C = p.C.slice(), y = Array.from({ length: p.n }, (_, i) => (p.P[i * 3 + 1] / 4095) * p.q), bajo = Math.min(...y), corte = Math.min(bajo + .9, .35), k = luz(...medio(p)) + 30
  for (let i = 0; i < p.n; i++) {
    const x = (p.P[i * 3] / 4095) * p.q, z = (p.P[i * 3 + 2] / 4095) * p.q, c = [C[i * 4], C[i * 4 + 1], C[i * 4 + 2]]
    const w = puntas ? paso(corte, bajo + .1, y[i]) : paso(.15, .8, Math.sin(Math.atan2(x, z + .15) * 27 + Math.hypot(x, z) * 16 + Math.sin(y[i] * 2.3) * 1.4)) * .62, s = Math.min(1.25, Math.max(.7, (luz(c[0], c[1], c[2]) + 30) / k))
    for (let e = 0; e < 3; e++) C[i * 4 + e] = Math.min(255, c[e] + (color[e] * s - c[e]) * w)
  }
  return { ...p, C }
}
/** Pinta la piel según lo lejos que esté de un punto de la cara, a los dos lados. */
function rubor(p: Pieza, [cx, cy, cz]: readonly number[], r: number, f: (c: RGB, w: number) => RGB): Pieza {
  const C = p.C.slice()
  for (let i = 0; i < p.n; i++) {
    const d = Math.hypot((Math.abs(p.P[i * 3]) / 4095) * p.q - cx, (p.P[i * 3 + 1] / 4095) * p.q - cy, (p.P[i * 3 + 2] / 4095) * p.q - cz), w = Math.exp(-((d / r) ** 2))
    if (w > .02) C.set(f([C[i * 4], C[i * 4 + 1], C[i * 4 + 2]], w).map((x) => Math.round(Math.min(255, x))), i * 4)
  }
  return { ...p, C }
}
const mezcla = (a: RGB, b: RGB, k: number) => a.map((x, e) => x + (b[e] - x) * k) as RGB

/** Lo que `Jugador` necesita saber de los ojos elegidos. */
export interface Mirada { abre: number; sube: number; inclina: number; pestanas: number }
interface Ficha extends Puntos { skin: string; iris: readonly [string, string]; tocado: 'straw' | 'scarf' | null; hombro: [number, number, number]; mirada?: Mirada }

/**
 * Cambia los rasgos de un cuerpo sin tocar los modelos originales. Primero pone lo prestado, ajustado a las medidas de su cabeza;
 * después moldea la cara entera, para que pelo, barba y gafas sigan encajando, y al final hace a medida cejas, boca y marcas.
 */
export async function retoca<M extends Ficha>(id: string, quien: Modelo<M>, rasgos: Traits): Promise<Modelo<M>> {
  const mio = cuerpoDe(id), piezas = { ...quien.piezas }, meta = { ...quien.meta }
  const suyo: RGB = quien.piezas.hair ? medio(quien.piezas.hair) : rgb(COLORS.castano), color = rasgos.color ? rgb(COLORS[rasgos.color]) : null, pelo = color ?? suyo
  const presta = async (clase: keyof typeof PIEZAS, de: string | null) => {
    const otro = de === null ? null : await cargaModelo<M>(de), cuerpo = cuerpoDe(de?.replace(/^jugador-/, '') ?? '')
    for (const [suya, nueva] of Object.entries(PIEZAS[clase])) {
      delete piezas[nueva]
      const p = otro?.piezas[suya]
      if (p) { const k = mio.craneo.map((x, e) => x / cuerpo.craneo[e]); piezas[nueva] = mueve(p, (v) => { for (let e = 0; e < 3; e++) v[e] = (v[e] - CRANEO[e]) * k[e] + CRANEO[e] }) }
    }
  }
  await Promise.all([
    rasgos.hair && presta('hair', HAIRS[rasgos.hair]),
    rasgos.fringe && presta('fringe', FRINGES[rasgos.fringe]),
    rasgos.beard && presta('beard', BEARDS[rasgos.beard]),
    rasgos.glasses && presta('glasses', GLASSES[rasgos.glasses]),
  ])
  for (const n of PELO) if (piezas[n] && (color || piezas[n] !== quien.piezas[n])) piezas[n] = tine(piezas[n], por(pelo, n === 'hair' || n === 'fringe' ? 1 : .92))
  if (color) for (const n of ['browL', 'browR']) if (piezas[n]) piezas[n] = tine(piezas[n], por(color, .78))
  const mecha = rasgos.streaks ? STREAKS[rasgos.streaks] : null
  if (mecha) for (const n of ['hair', 'fringe']) if (piezas[n] && (n === 'hair' || rasgos.streaks !== 'puntas')) piezas[n] = mechas(piezas[n], rgb(mecha), rasgos.streaks === 'puntas')
  // Un peinado nuevo se luce sin lo que llevara en la cabeza. Las pecas se guardan como la última pieza del tocado.
  if (rasgos.hair || (rasgos.fringe && FRINGES[rasgos.fringe])) { const tocado = Object.keys(piezas).filter((n) => n.startsWith('hat')); if (mio.pecas) tocado.pop(); for (const n of tocado) delete piezas[n]; meta.tocado = null }
  const suyas = mio.pecas ? Object.keys(piezas).filter((n) => n.startsWith('hat')).at(-1) : undefined
  if (rasgos.skin) {
    const de = rgb(quien.meta.skin), a = rgb(SKINS[rasgos.skin]), cambia = (p: Pieza) => pinta(p, (c) => c.map((x, e) => x * a[e] / de[e]) as RGB)
    for (const n of Object.keys(piezas)) if (n === 'skin' || n.startsWith('h_') || n === suyas) piezas[n] = cambia(piezas[n])
    meta.skin = SKINS[rasgos.skin]
  }
  cincela(piezas, meta, rasgos, ANCHO * mio.craneo[0], por(pelo, .78))
  if (rasgos.marks) {
    const marca = MARKS[rasgos.marks], piel = rgb(meta.skin), frente = superficie(piezas.skin)
    if (suyas) delete piezas[suyas]
    if (marca === 'pecas' || marca === 'ambas') piezas.marcas = pecas(frente, piel)
    if (marca === 'lunar') piezas.marcas = lunar(frente, meta.mouth)
    if (marca === 'coloretes' || marca === 'ambas') piezas.skin = rubor(piezas.skin, [.46, -.25, frente(.46, -.25)], .24, (c, w) => mezcla(c, [Math.min(255, piel[0] * 1.06), piel[1] * .58, piel[2] * .56], w * .6))
  }
  if (rasgos.iris) meta.iris = IRISES[rasgos.iris]
  if (rasgos.eyes || rasgos.lashes) { const { abre, sube, inclina } = rasgos.eyes ? EYES[rasgos.eyes] : { abre: 1, sube: 0, inclina: 0 }; meta.mirada = { abre, sube, inclina, pestanas: rasgos.lashes ? LASHES[rasgos.lashes] : 0 } }
  return { meta, piezas }
}
const por = (c: RGB, k: number) => c.map((x) => x * k) as RGB

/** Da forma a la cabeza y le hace cejas y boca. */
function cincela(piezas: Record<string, Pieza>, meta: Ficha, rasgos: Traits, craneo: number, pelo: RGB): void {
  const cabeza = Object.keys(piezas).filter((n) => !/^(cloth|legs|arm_|h_)/.test(n))
  const mueveTodo = (campo: (v: [number, number, number]) => void, cuales = cabeza) => { for (const n of cuales) piezas[n] = moldea(piezas[n], [campo]) }
  const [ex, ey, ez, er] = meta.eye
  if (rasgos.face) {
    const campo = molde(piezas.skin, craneo, FACES[rasgos.face]), ojo: [number, number, number] = [ex, ey, ez], labio: [number, number, number] = [...meta.mouth]
    mueveTodo(campo); campo(ojo); campo(labio); meta.eye = [...ojo, er]; meta.mouth = labio
  }
  if (rasgos.ears) mueveTodo(orejas(craneo, EARS[rasgos.ears]), ['skin'])
  if (rasgos.nose) mueveTodo(nariz(superficie(piezas.skin), meta, NOSES[rasgos.nose]), ['skin'])
  if (rasgos.eyes) {
    const ojo = EYES[rasgos.eyes]; mueveTodo(cuencas(meta.eye, ojo), ['skin'])
    // Las cejas que no se cambian suben o bajan con el tamaño del ojo.
    const sube = er * (ojo.talla - 1) * 1.2; mueveTodo((v) => { v[1] += sube; v[2] += Math.max(0, sube) * .4 }, cabeza.filter((n) => n.startsWith('brow')))
    meta.eye = [meta.eye[0], meta.eye[1], meta.eye[2], er * ojo.talla]
  }
  if (!rasgos.brows && !rasgos.mouth && !rasgos.lips) return
  const frente = superficie(piezas.skin)
  if (rasgos.brows) for (const [n, lado] of [['browR', 1], ['browL', -1]] as const) piezas[n] = ceja(frente, meta.eye, BROWS[rasgos.brows], lado, pelo)
  if (rasgos.mouth || rasgos.lips) {
    const forma = MOUTHS[rasgos.mouth ?? 'normal'], piel = rgb(meta.skin), labio: RGB = rasgos.lips ? mezcla(rgb(LIPS[rasgos.lips]), piel, .25) : [piel[0] * .84, piel[1] * .62, piel[2] * .58]
    // Los labios pintados en la piel se borran: los nuevos van encima.
    const [x, y, z] = meta.mouth; let n = 0, tono: RGB = [0, 0, 0]
    const { P, q, C } = piezas.skin; for (let i = 0; i < piezas.skin.n; i++) { const d = Math.hypot((P[i * 3] / 4095) * q - x, (P[i * 3 + 1] / 4095) * q - y); if ((P[i * 3 + 2] / 4095) * q > z - .3 && d > .36 && d < .46) { n++; tono = tono.map((t, e) => t + C[i * 4 + e]) as RGB } }
    if (n) { const liso = por(tono, 1 / n); piezas.skin = rubor(piezas.skin, [0, y, z], .26, (c, w) => mezcla(c, liso, Math.min(1, w * 2.2))) }
    piezas.mNeutral = boca(frente, meta.mouth, forma, labio); piezas.mGrin = boca(frente, meta.mouth, forma, labio, true)
    if (rasgos.lips) piezas.mKiss = tine(piezas.mKiss, labio)
  }
}

/** Ancho de hombros y de caderas. Va después del atuendo, para que sirva igual con cualquier ropa. */
export function complexion<M extends Ficha>(id: string, { meta, piezas }: Modelo<M>, rasgos: Traits): Modelo<M> {
  if (!rasgos.build) return { meta, piezas }
  const k = BUILDS[rasgos.build] / cuerpoDe(id).hombros, [x, y, z] = meta.hombro, ropa = { ...piezas }, ancho = ensancha(k), barriga = Math.max(0, k - 1) * 1.1
  for (const n of Object.keys(ropa)) if (/^(cloth|legs)/.test(n)) ropa[n] = mueve(ropa[n], (v) => { ancho(v); if (v[2] > 0) v[2] *= 1 + barriga * paso(-1.9, -2.7, v[1]) })
  return { meta: { ...meta, hombro: [x * k, y, z] }, piezas: ropa }
}
