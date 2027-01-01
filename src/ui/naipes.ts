import type { Back } from '../content/prizes'
import type { Rank, Suit } from '../engine'

/**
 * La baraja del juego: los palos y las figuras son fotos de piezas modeladas con la misma tinta que los personajes
 * (`scripts/modelos/baraja.py` y `npm run baraja`). La usan las cartas planas y las de la mesa en 3D.
 */
type Color = 'v' | 'r' | 'o'
/** x, y y escala. */
type Sitio = [number, number, number?]
/** x, y, escala y giro. */
type Giro = [number, number, number, number]

const FOTOS = import.meta.glob<string>('./baraja/*.webp', { query: '?url', import: 'default', eager: true })
/** Ancho de cada foto respecto a su alto. */
const ANCHO: Record<string, number> = { 'as-oros': 1.23, 'basto-o': 0.292, 'basto-r': 0.328, 'basto-v': 0.334, 'caballo-bastos': 0.721, 'caballo-copas': 0.721, 'caballo-espadas': 0.719, 'caballo-oros': 0.719, copa: 0.736, espada: 0.344, oro: 0.958, 'rey-bastos': 0.469, 'rey-copas': 0.492, 'rey-espadas': 0.456, 'rey-oros': 0.497, 'sota-bastos': 0.579, 'sota-copas': 0.594, 'sota-espadas': 0.566, 'sota-oros': 0.603 }
/** Pone una foto centrada en (x, y), con su alto y su giro. */
function foto(nombre: string, x: number, y: number, alto: number, giro = 0) {
  const w = +(alto * ANCHO[nombre]).toFixed(2)
  return `<image href="${FOTOS[`./baraja/${nombre}.webp`]}" x="${-w / 2}" y="${-alto / 2}" width="${w}" height="${alto}" transform="translate(${x} ${y}) rotate(${giro})"/>`
}

const grid = (xs: number[], ys: number[]): Sitio[] => ys.flatMap((y) => xs.map((x): Sitio => [x, y]))
const L = 25, R = 75
const PUNTOS: Record<number, Sitio[]> = {   // oros y copas: [x, y, escala]
  2: [[50, 43, 1], [50, 113, 1]], 3: [[31, 34, .94], [66, 78, .94], [31, 121, .94]],
  4: grid([L + 3, R - 3], [31, 124]), 5: [...grid([L + 3, R - 3], [31, 124]), [50, 77.500, 1.050]], 6: grid([L + 3, R - 3], [30, 77.500, 125]),
  7: [...grid([L + 3, R - 3], [30, 80, 125]), [50, 54]],
}
const ESP: Record<number, Giro[]> = {      // [x, y, escala, giro]
  2: [[29, 77, 1.22, 0], [71, 77, 1.22, 180]], 3: [[27, 77, 1.22, 0], [50, 77, 1.22, 180], [73, 77, 1.22, 0]],
  4: [[28, 38, .58, -30], [72, 38, .58, 30], [28, 116, .58, 210], [72, 116, .58, 150]],
  5: [[22, 39, .54, 0], [78, 39, .54, 0], [50, 77, .5, 90], [22, 115, .54, 180], [78, 115, .54, 180]],
  6: [22, 50, 78].flatMap((x): Giro[] => [[x, 41, .56, 0], [x, 113, .56, 180]]), 7: [...[22, 50, 78].flatMap((x): Giro[] => [[x, 38, .53, 0], [x, 116, .53, 180]]), [50, 77, .5, 90]],
}
const BAS: Record<number, [...Giro, Color][]> = {
  2: [[29, 77, 1.22, 0, 'v'], [71, 77, 1.22, 180, 'r']], 3: [[50, 77, 1.22, 180, 'r'], [50, 77, 1.22, 31, 'v'], [50, 77, 1.22, -31, 'o']],
  4: [[29, 39, .60, -32, 'v'], [71, 39, .60, 32, 'r'], [29, 115, .60, 212, 'r'], [71, 115, .60, 148, 'v']],
  5: [[29, 39, .56, 212, 'v'], [71, 39, .56, 148, 'r'], [50, 77, .54, -90, 'o'], [29, 115, .56, -32, 'r'], [71, 115, .56, 32, 'v']],
  6: [[23, 41, .56, 0, 'r'], [50, 41, .56, 180, 'v'], [77, 41, .56, 0, 'r'], [23, 113, .56, 180, 'v'], [50, 113, .56, 0, 'r'], [77, 113, .56, 180, 'v']],
  7: [[23, 38, .52, 0, 'r'], [50, 38, .52, 180, 'v'], [77, 38, .52, 0, 'r'], [50, 77, .5, -90, 'o'], [23, 116, .52, 180, 'v'], [50, 116, .52, 0, 'r'], [77, 116, .52, 180, 'v']],
}
function simbolos(n: Rank, palo: Suit): string {
  if (n >= 10) { const nombre = `${n === 10 ? 'sota' : n === 11 ? 'caballo' : 'rey'}-${palo}`; return foto(nombre, 50, n === 11 ? 80 : 78, Math.min(n === 11 ? 126 : 130, 90 / ANCHO[nombre])) }
  if (n === 1) return { oros: foto('as-oros', 50, 77, 74), copas: foto('copa', 50, 77, 104), espadas: foto('espada', 50, 77, 134, 24), bastos: foto('basto-v', 50, 77, 132, 24) }[palo]
  if (palo === 'espadas') return ESP[n].map(([x, y, s, r]) => foto('espada', x, y, 106 * s, r + 180)).join('')
  if (palo === 'bastos') return BAS[n].map(([x, y, s, r, t]) => foto(`basto-${t}`, x, y, 104 * s, r)).join('')
  const [nombre, alto] = palo === 'oros' ? ['oro', 35] : ['copa', 40]
  return PUNTOS[n].map(([x, y, s = n > 5 ? .94 : 1]) => foto(nombre, x, y, (n < 4 ? 1.32 : 1) * alto * s)).join('')
}
// La «pinta»: cortes del marco que delatan el palo.
const CORTES: Record<Suit, number[]> = { oros: [], copas: [50], espadas: [36, 64], bastos: [29, 50, 71] }
function marco(palo: Suit) {
  const e = (y: number) => { const s = [8, ...CORTES[palo].flatMap((x) => [x - 5, x + 5]), 92]; return Array.from({ length: s.length / 2 }, (_, i) => `M${s[i * 2]} ${y}H${s[i * 2 + 1]}`).join('') }
  return `<path d="${e(8)}${e(146)}M8 8V146M92 8V146" fill="none" stroke="#8a6a35" stroke-width="1.300" stroke-linecap="round"/>`
}
const PAPEL = '#fff8e8', TINTA = '#2a1710'
/** Dibujo de una carta sobre 100 × 154. Con `solo`, solo los símbolos: sirve para calcular el relieve. */
export function naipe(n: Rank, palo: Suit, solo = false): string {
  if (solo) return simbolos(n, palo)
  const num = (r: number) => `<g transform="rotate(${r} 50 77)"><rect x="3" y="4.500" width="${n > 9 ? 17 : 11}" height="17" rx="2" fill="${PAPEL}"/><text x="${n > 9 ? 3.500 : 4}" y="18" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="16" letter-spacing="${n > 9 ? -.8 : 0}" fill="${TINTA}">${n}</text></g>`
  return `<rect width="100" height="154" fill="${PAPEL}"/>${marco(palo)}${simbolos(n, palo)}${num(0)}${num(180)}`
}
/** La misma carta en la baraja antigua de la Sierra: papel tostado, orla doble y, donde queda hueco, una rama de olivo. */
export function naipeAntiguo(n: Rank, palo: Suit): string {
  const papel = '#ead3a2', rama = n === 4 ? `<g transform="translate(50 77)" stroke="${TINTA}" stroke-width=".9"><path d="M-13 9Q-2 3 13-10" fill="none" stroke="#6b4a24" stroke-width="2"/><g fill="#71803a">${[[-9, 7, -75], [-3, 4, 110], [1, 1, -70], [6, -4, 105], [10, -8, -60], [13, -10, 45]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0Q5-4 11 0Q5 4 0 0z"/>`).join('')}</g><ellipse cx="-2" cy="9" rx="3" ry="4" fill="#3f2b45"/><ellipse cx="7" cy="2" rx="3" ry="4" fill="#55632b"/></g>` : ''
  return `<defs><filter id="tostado"><feColorMatrix values=".62 .3 .08 0 .02 .2 .62 .1 0 0 .12 .28 .42 0 -.02 0 0 0 1 0"/></filter><radialGradient id="roce" r=".8"><stop offset=".55" stop-color="#8a5a24" stop-opacity="0"/><stop offset="1" stop-color="#8a5a24" stop-opacity=".5"/></radialGradient></defs>`
    + `<g filter="url(#tostado)">${naipe(n, palo)}</g><rect width="100" height="154" fill="${papel}" style="mix-blend-mode:multiply"/><path d="M11 11H89V143H11z" fill="none" stroke="#7a4a1e" stroke-width=".7"/>${rama}<rect width="100" height="154" fill="url(#roce)"/><path d="M0 52q7 3 12 1M100 109q-8-2-13 1M63 154q-1-6 2-9" fill="none" stroke="#6b431c" stroke-width=".6" opacity=".7"/>`
}
/** Reverso de la baraja, con los colores y el dibujo que lleve puestos. */
export function dorso({ color, line, motif }: Pick<Back, 'color' | 'line' | 'motif'>): string {
  const r = []
  for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) r.push(`<path transform="translate(${8 + x * 12} ${11 + y * 12})" d="${motif}"/>`)
  return `<rect width="100" height="154" fill="${PAPEL}"/><rect x="6" y="6" width="88" height="142" rx="5" fill="${color}" stroke="${TINTA}" stroke-width="1.300"/><g fill="none" stroke="${line}" stroke-width=".8">${r.join('')}</g><path d="M0 0H100V154H0zM11 6a5 5 0 0 0-5 5V143a5 5 0 0 0 5 5H89a5 5 0 0 0 5-5V11a5 5 0 0 0-5-5z" fill="${PAPEL}" fill-rule="evenodd"/><circle cx="50" cy="77" r="21" fill="${color}" stroke="${line}" stroke-width="1.600"/>${foto('oro', 50, 77, 35)}`
}

const datos = new Map<string, Promise<string>>()
const incrusta = (url: string) => {
  let p = datos.get(url)
  if (!p) {
    p = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error('No se ha podido cargar la baraja')
      const b = await r.blob()
      return new Promise<string>((ok, ko) => { const f = new FileReader(); f.onload = () => ok(f.result as string); f.onerror = () => ko(f.error); f.readAsDataURL(b) })
    })
    p.catch(() => datos.delete(url)); datos.set(url, p)
  }
  return p
}
/** Trae todas las fotos de una vez, para que ninguna carta tarde en salir. */
export const precarga = () => Promise.all(Object.values(FOTOS).map(incrusta))
/** El dibujo como SVG suelto, con las fotos dentro, para pintarlo en un lienzo. */
export async function svgSuelto(dibujo: string): Promise<string> {
  for (const url of new Set([...dibujo.matchAll(/href="([^"]+)"/g)].map((m) => m[1]))) dibujo = dibujo.replaceAll(`href="${url}"`, `href="${await incrusta(url)}"`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 154" width="500" height="770">${dibujo}</svg>`
}
