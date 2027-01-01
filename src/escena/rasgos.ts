import { BEARDS, COLORS, GLASSES, HAIRS, SKINS, type Traits } from '../profile/traits'
import { cuerpoDe } from './atuendo'
import { cargaModelo, mueve, type Modelo, type Pieza } from './malla'

/** Lo que se coge prestado de otro vecino con cada rasgo. */
const PIEZAS = { hair: ['hair'], beard: ['must', 'beard'], glasses: ['glasses'] } as const
/** Centro del cráneo, común a todos: las cabezas solo cambian de medida. */
const CRANEO = [0, .18, -.03]

type RGB = [number, number, number]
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

/** Cambia los rasgos de un cuerpo sin tocar los modelos originales. Lo prestado se ajusta a las medidas de su cabeza. */
export async function retoca<M extends { skin: string; tocado: 'straw' | 'scarf' | null }>(id: string, quien: Modelo<M>, rasgos: Traits): Promise<Modelo<M>> {
  const mio = cuerpoDe(id), piezas = { ...quien.piezas }, meta = { ...quien.meta }
  const suyo = medio(quien.piezas.hair), color = rasgos.color ? rgb(COLORS[rasgos.color]) : null
  const presta = async (clase: keyof typeof PIEZAS, de: string | null) => {
    const otro = de === null ? null : await cargaModelo<M>(`jugador-${de}`)
    for (const n of PIEZAS[clase]) {
      delete piezas[n]
      const p = otro?.piezas[n]
      if (p) { const k = mio.craneo.map((x, e) => x / cuerpoDe(de!).craneo[e]); piezas[n] = mueve(p, (v) => { for (let e = 0; e < 3; e++) v[e] = (v[e] - CRANEO[e]) * k[e] + CRANEO[e] }) }
    }
  }
  await Promise.all([
    rasgos.hair && presta('hair', HAIRS[rasgos.hair]),
    rasgos.beard && presta('beard', BEARDS[rasgos.beard]),
    rasgos.glasses && presta('glasses', GLASSES[rasgos.glasses]),
  ])
  for (const n of ['hair', 'must', 'beard'] as const) if (piezas[n] && (color || piezas[n] !== quien.piezas[n])) piezas[n] = tine(piezas[n], (color ?? suyo).map((x) => x * (n === 'hair' ? 1 : .92)) as RGB)
  if (color) for (const n of ['browL', 'browR']) if (piezas[n]) piezas[n] = tine(piezas[n], color.map((x) => x * .78) as RGB)
  // Un peinado nuevo se luce sin lo que llevara en la cabeza. Las pecas se guardan como la última pieza del tocado.
  if (rasgos.hair) { const tocado = Object.keys(piezas).filter((n) => n.startsWith('hat')); if (mio.pecas) tocado.pop(); for (const n of tocado) delete piezas[n]; meta.tocado = null }
  if (rasgos.skin) {
    const de = rgb(quien.meta.skin), a = rgb(SKINS[rasgos.skin]), cambia = (p: Pieza) => pinta(p, (c) => c.map((x, e) => x * a[e] / de[e]) as RGB)
    const pecas = mio.pecas ? Object.keys(piezas).filter((n) => n.startsWith('hat')).at(-1) : undefined
    for (const n of Object.keys(piezas)) if (n === 'skin' || n.startsWith('h_') || n === pecas) piezas[n] = cambia(piezas[n])
    meta.skin = SKINS[rasgos.skin]
  }
  return { meta, piezas }
}
