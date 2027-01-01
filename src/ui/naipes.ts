import type { Rank, Suit } from '../engine'

/**
 * La baraja del juego: los palos y las figuras son fotos de piezas modeladas con la misma tinta que los personajes
 * (`scripts/modelos/baraja.py` y `npm run baraja`). La usan las cartas planas y las de la mesa en 3D.
 */
/**
 * Las dos barajas: la corriente y la de la Sierra, que se gana con las familias. Comparten papel, sitio de los símbolos y
 * números, para leerse igual; cambian las piezas modeladas y la orla.
 */
export type Serie = 'comun' | 'sierra'
type Color = 'v' | 'r' | 'o'
/** x, y y escala. */
type Sitio = [number, number, number?]
/** x, y, escala y giro. */
type Giro = [number, number, number, number]

const FOTOS = import.meta.glob<string>('./baraja/*.webp', { query: '?url', import: 'default', eager: true })
/** Ancho de cada foto respecto a su alto. */
const ANCHO: Record<string, number> = { 'as-oros': 1.23, 'basto-o': 0.292, 'basto-r': 0.328, 'basto-v': 0.334, 'caballo-bastos': 0.721, 'caballo-copas': 0.721, 'caballo-espadas': 0.719, 'caballo-oros': 0.719, copa: 0.736, espada: 0.344, oro: 0.958, 'rey-bastos': 0.469, 'rey-copas': 0.492, 'rey-espadas': 0.456, 'rey-oros': 0.497, 'sota-bastos': 0.579, 'sota-copas': 0.594, 'sota-espadas': 0.566, 'sota-oros': 0.603,
  'as-oros-s': 1.065, 'basto-o-s': 0.305, 'basto-r-s': 0.347, 'basto-v-s': 0.339, 'copa-s': 0.697, 'espada-s': 0.356, 'jinete-bastos': 0.754, 'jinete-copas': 0.754, 'jinete-espadas': 0.719, 'jinete-oros': 0.754, 'mozo-bastos': 0.634, 'mozo-copas': 0.599, 'mozo-espadas': 0.551, 'mozo-oros': 0.607, 'oro-s': 0.954, 'patriarca-bastos': 0.496, 'patriarca-copas': 0.479, 'patriarca-espadas': 0.453, 'patriarca-oros': 0.484 }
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
const FIGURAS: Record<Serie, Record<number, string>> = { comun: { 10: 'sota', 11: 'caballo', 12: 'rey' }, sierra: { 10: 'mozo', 11: 'jinete', 12: 'patriarca' } }
function simbolos(n: Rank, palo: Suit, serie: Serie): string {
  const pieza = (nombre: string, x: number, y: number, alto: number, giro = 0) => foto(serie === 'sierra' ? `${nombre}-s` : nombre, x, y, alto, giro)
  if (n >= 10) { const nombre = `${FIGURAS[serie][n]}-${palo}`; return foto(nombre, 50, n === 11 ? 80 : 78, Math.min(n === 11 ? 126 : 130, 90 / ANCHO[nombre])) }
  if (n === 1) return { oros: pieza('as-oros', 50, 77, serie === 'sierra' ? 82 : 74), copas: pieza('copa', 50, 77, 104), espadas: pieza('espada', 50, 77, 134, 24), bastos: pieza('basto-v', 50, 77, 132, 24) }[palo]
  if (palo === 'espadas') return ESP[n].map(([x, y, s, r]) => pieza('espada', x, y, 106 * s, r + 180)).join('')
  if (palo === 'bastos') return BAS[n].map(([x, y, s, r, t]) => pieza(`basto-${t}`, x, y, 104 * s, r)).join('')
  const [nombre, alto] = palo === 'oros' ? ['oro', 35] : ['copa', 40]
  return PUNTOS[n].map(([x, y, s = n > 5 ? .94 : 1]) => pieza(nombre, x, y, (n < 4 ? 1.32 : 1) * alto * s)).join('')
}
// La «pinta»: cortes del marco que delatan el palo.
const CORTES: Record<Suit, number[]> = { oros: [], copas: [50], espadas: [36, 64], bastos: [29, 50, 71] }
/** Tramos en que la pinta parte un lado que va de `a` a `b`. */
function tramos(palo: Suit, a: number, b: number): [number, number][] {
  const s = [a, ...CORTES[palo].flatMap((x) => [x - 5, x + 5]), b]
  return Array.from({ length: s.length / 2 }, (_, i) => [s[i * 2], s[i * 2 + 1]])
}
/** Ancho y alto de la casilla del número. El marco empieza donde acaba: por debajo no hay nada que se marque en relieve. */
const casilla = (n: Rank) => ({ ancho: n > 9 ? 17 : 11, alto: 17, x: 3, y: 4.5 })
/** Lo que se dibuja arriba y a la derecha se repite girado abajo y a la izquierda. */
const gemelos = (mitad: string) => `<g>${mitad}</g><g transform="rotate(180 50 77)">${mitad}</g>`
function marco(n: Rank, palo: Suit) {
  const c = casilla(n), alto = tramos(palo, c.x + c.ancho, 92).map(([a, b]) => `M${a} 8H${b}`).join('')
  return gemelos(`<path d="${alto}M92 8V${154 - c.y - c.alto}" fill="none" stroke="#8a6a35" stroke-width="1.300" stroke-linecap="round"/>`)
}

/** Cenefa de cada palo en la baraja de la Sierra: fondo, color del bordado y el motivo, centrado en (x, y). */
const CENEFA: Record<Suit, { fondo: string; hilo: string; motivo: (x: number, y: number, i: number) => string }> = {
  // Soles.
  oros: { fondo: '#a8232b', hilo: '#f2c14a', motivo: (x, y) => `M${x - 1.9} ${y}L${x - .6} ${y - .6}L${x} ${y - 1.9}L${x + .6} ${y - .6}L${x + 1.9} ${y}L${x + .6} ${y + .6}L${x} ${y + 1.9}L${x - .6} ${y + .6}z` },
  // Uvas, de tres en tres, y hojas.
  copas: { fondo: '#1f4f86', hilo: '#f0d79a', motivo: (x, y, i) => i % 2 ? [[-.8, -.7], [.8, -.7], [0, .7]].map(([a, b]) => `M${x + a - .75} ${y + b}a.75.75 0 1 0 1.5 0a.75.75 0 1 0-1.5 0z`).join('') : `M${x - 1.8} ${y}Q${x} ${y - 2.1} ${x + 1.8} ${y}Q${x} ${y + 2.1} ${x - 1.8} ${y}z` },
  // Rombos de las mantas.
  espadas: { fondo: '#243a72', hilo: '#e9eef6', motivo: (x, y, i) => { const r = i % 2 ? .9 : 1.9; return `M${x - r} ${y}L${x} ${y - r}L${x + r} ${y}L${x} ${y + r}z` } },
  // Hojas y bellotas.
  bastos: { fondo: '#2f6a34', hilo: '#f0c25a', motivo: (x, y, i) => i % 2 ? `M${x - 1} ${y}a1 1.300 0 1 0 2 0a1 1.300 0 1 0-2 0z` : `M${x - 1.9} ${y - 1.9}Q${x + 1.6} ${y - 1.6} ${x + 1.9} ${y + 1.9}Q${x - 1.6} ${y + 1.6} ${x - 1.9} ${y - 1.9}z` },
}
/** Centro, ancho y paso de la cenefa. */
const BANDA = { x: 7, y: 7, ancho: 5.4, paso: 4.6 }
/** La orla de la Sierra: una cenefa bordada entre dos hilos de oro, partida por la pinta, con volutas, si caben, en las esquinas sin número. */
function orla(n: Rank, palo: Suit) {
  const { x: X, y: Y, ancho, paso } = BANDA, { fondo, hilo, motivo } = CENEFA[palo], m = ancho / 2, c = casilla(n)
  let fondos = '', motivos = ''
  const banda = (a: number, b: number, fijo: number, vertical: boolean) => {
    const cuantos = Math.max(1, Math.round((b - a) / paso) - 1)
    fondos += vertical ? `M${fijo - m} ${a}H${fijo + m}V${b}H${fijo - m}z` : `M${a} ${fijo - m}H${b}V${fijo + m}H${a}z`
    for (let i = 0; i < cuantos; i++) { const k = +(a + ((b - a) * (i + .5)) / cuantos).toFixed(2); motivos += vertical ? motivo(fijo, k, i) : motivo(k, fijo, i) }
  }
  for (const [a, b] of tramos(palo, c.x + c.ancho + 1, 100 - X + m)) banda(a, b, Y, false)
  banda(Y + m, 153 - c.y - c.alto, 100 - X, true)
  const voluta = n === 1 || n > 9 ? `<path d="M${100 - X - m} ${Y + m + 11}q-1-5-4-5.500t-2.600 3t2.600 1M${100 - X - m - 11} ${Y + m}q5 1 5.500 4t-3 2.600t-1-2.600" fill="none" stroke="#c08a1e" stroke-width=".9" stroke-linecap="round"/>` : ''
  return gemelos(`<path d="${fondos}" fill="${fondo}" stroke="#d9a52a" stroke-width=".8" stroke-linejoin="round"/><path d="${motivos}" fill="${hilo}"/>${voluta}`)
}

const PAPEL = '#fff8e8', TINTA = '#2a1710'
/** Símbolos y marco: lo que se levanta del papel. */
function estampa(n: Rank, palo: Suit, serie: Serie) {
  // La orla es más ancha que el marco: los símbolos se recogen un poco.
  return serie === 'sierra' ? `${orla(n, palo)}<g transform="translate(3 4.620) scale(.94)">${simbolos(n, palo, serie)}</g>` : marco(n, palo) + simbolos(n, palo, serie)
}
/** Dibujo de una carta sobre 100 × 154. Con `solo`, sin papel ni números: sirve para calcular el relieve. */
export function naipe(n: Rank, palo: Suit, serie: Serie = 'comun', solo = false): string {
  if (solo) return estampa(n, palo, serie)
  const c = casilla(n), num = `<rect x="${c.x}" y="${c.y}" width="${c.ancho}" height="${c.alto}" rx="2" fill="${PAPEL}"/><text x="${n > 9 ? 3.500 : 4}" y="18" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="16" letter-spacing="${n > 9 ? -.8 : 0}" fill="${TINTA}">${n}</text>`
  return `<rect width="100" height="154" fill="${PAPEL}"/>${estampa(n, palo, serie)}${gemelos(num)}`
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
const DE_SIERRA = new RegExp(`/(${Object.values(FIGURAS.sierra).join('|')})-|-s\\.webp$`)
/** Trae de una vez las fotos de las barajas que se vayan a usar, para que ninguna carta tarde en salir. */
export const precarga = (series: readonly Serie[]) => Promise.all(Object.entries(FOTOS).filter(([ruta]) => series.includes(DE_SIERRA.test(ruta) ? 'sierra' : 'comun')).map(([, url]) => incrusta(url)))
/** El dibujo como SVG suelto, con las fotos dentro, para pintarlo en un lienzo. */
export async function svgSuelto(dibujo: string): Promise<string> {
  for (const url of new Set([...dibujo.matchAll(/href="([^"]+)"/g)].map((m) => m[1]))) dibujo = dibujo.replaceAll(`href="${url}"`, `href="${await incrusta(url)}"`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 154" width="500" height="770">${dibujo}</svg>`
}
