import type { Rank, Suit } from '../engine'

/**
 * La baraja, dibujada para la app según el patrón castellano: espadas azules con puño en espiral, bastos verdes, rojos
 * y dorados, copas rojas con borde de oro y monedas con perfil grabado. La usan las cartas planas y las de la mesa en 3D.
 */
type Tono = 'v' | 'r' | 'o'
/** x, y y escala. */
type Sitio = [number, number, number?]
/** x, y, escala y giro. */
type Giro = [number, number, number, number]

const K = '#1d1410', st = (w: number) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const T = (x: number, y: number, s: number, r: number, body: string) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`

// Todas las piezas largas miden 100 de alto. La espada tiene el puño arriba.
const ESPADA = `<g ${st(1.3)}>
<path d="M-4.200-26V43L0 50 4.200 43V-26z" fill="#6f9fd8"/><path d="M.6-26V48.500L4.200 43V-26z" fill="#3566ad" stroke="none"/><path d="M-2.700-24V41" stroke="#b9d5f3" stroke-width="1.100" fill="none"/><path d="M.6-26V48" stroke-width=".6" fill="none"/>
<path d="M-3.300-46h6.600l.7 15h-8z" fill="#b3141b"/><path d="M-3.400-40.500l6.800-4.500M-3.600-36l7.200-4.800M-3.800-31.500l7.600-5" stroke="${K}" stroke-width="3"/><path d="M-3.400-40.500l6.800-4.500M-3.600-36l7.200-4.800M-3.800-31.500l7.600-5" stroke="#f6cf1c" stroke-width="1.700"/>
<circle cy="-47.500" r="2.900" fill="#f6cf1c"/>
<g transform="translate(0 -29) scale(.78 .92) translate(0 29)"><path d="M0-34.500c2 2.600 3.800 3.600 7.200 3.400-.6-2.800.8-4.600 3-4.600s3.400 1.800 2.800 3.900c2.300-.6 4 .7 4 2.700s-1.700 3.300-4 2.700c.6 2.100-.6 3.900-2.800 3.900s-3.600-1.800-3-4.600c-3.400-.2-5.200.8-7.200 3.400-2-2.600-3.800-3.600-7.200-3.400.6 2.800-.8 4.600-3 4.600s-3.400-1.800-2.800-3.900c-2.300.6-4-.7-4-2.700s1.700-3.300 4-2.700c-.6-2.100.6-3.900 2.800-3.900s3.600 1.800 3 4.600c3.400.2 5.200-.8 7.200-3.400z" fill="#f6cf1c"/></g>
<circle cy="-29" r="2.500" fill="#c4161d" stroke-width="1"/></g>`

const TONO: Record<Tono, readonly [string, string, string]> = { v: ['#4f9d17', '#2f6d0c', '#7fc43a'], r: ['#b3121a', '#7c0a10', '#d8434a'], o: ['#cf9f12', '#94700a', '#ecc648'] }
// El basto tiene la parte gruesa arriba.
const basto = (t: Tono) => { const [a, b, c] = TONO[t]; return `<g ${st(1.3)}>
<path d="M-8.500-43.500C-7-48.500-2.500-50.500 2-50 6.500-49.600 9.400-46.500 10-42l.6 8 1.900 2.600-2.300 2.400-.6 9.600-1.200 12 1.900 2.700-2.600 2L5.900 11.500l1.500 2.700-2.200 1.700L3.600 32 2.900 47.500C1.500 50-1.700 50-2.700 47.500L-4 32-5.900 16l-2.300-2.500 1.500-2.600L-8.400-4l-2.300-2.300 1.500-2.800-1-14.400-2.300-2.500 1.900-3z" fill="${a}"/>
<path d="M5.500-48.800C8-47.500 9.600-45 10-42l.6 8-.8 14-1.200 12.500L5.900 11.500 3.600 32 2.900 47.500.8 49 2.500 20 5-10z" fill="${b}" stroke="none"/><path d="M-7-41c.4-3 1.900-5 4-6" stroke="${c}" stroke-width="1.700" fill="none"/>
<path d="M-.3-42.500C1.900-41 2.500-30 1.900-18L.3 26-1.700-18C-2.500-30-2.300-41-.3-42.500z" fill="#fff04d" stroke-width=".8"/>
<g fill="${b}" stroke-width="1"><ellipse cx="6.300" cy="-31" rx="2.200" ry="2.700" transform="rotate(20 6.300 -31)"/><ellipse cx="-5.900" cy="-25" rx="2.200" ry="2.700"/><ellipse cx="4.900" cy="-5" rx="1.800" ry="2.300"/><ellipse cx="-4.300" cy="11" rx="1.500" ry="2"/></g><g fill="${K}" stroke="none"><circle cx="6.300" cy="-31" r=".8"/><circle cx="-5.900" cy="-25" r=".8"/><circle cx="4.900" cy="-5" r=".7"/></g>
<ellipse cy="47" rx="2" ry="1.700" fill="#f0cf6a" stroke-width=".9"/></g>` }

const COPA = `<g ${st(1)}>
<path d="M-8.500 17.500h17l2.500 4h-22z" fill="#f6cf1c"/><path d="M-11.500 21.300h23v2.700h-23z" fill="#3d63a8"/>
<path d="M-3 8.500h6c.3 4.500 2 7 5.500 9h-17c3.500-2 5.200-4.500 5.500-9z" fill="#f6cf1c"/><path d="M0 9v8M-2 10c0 3-1.500 5.500-3.500 7.200M2 10c0 3 1.500 5.500 3.500 7.200" stroke-width=".7" fill="none"/>
<ellipse cy="8.300" rx="4.600" ry="1.700" fill="#3d63a8"/>
<path d="M-15.500-15.500C-15-3-10.500 5-4 7.500h8C10.500 5 15-3 15.500-15.500z" fill="#cf1219"/><path d="M5-15.500h10.500C15-3 10.500 5 4 7.500H1.500C5 2 6-6 5-15.500z" fill="#8e0c12" stroke="none"/><path d="M-12.800-12c.4 5 1.500 8.500 3.200 11" stroke="#f0787c" stroke-width="1.400" fill="none"/>
<path d="M-10.500 1.200C-8 5-6 6.700-4 7.500h8c2-.8 4-2.500 6.500-6.300-1.800-.2-2.700.7-3.500 2C6.400 1.700 5.400.6 3.800.8 3 1.200 2.400 2 2 3.200 1.500 1.600 1 .7 0 .7S-1.500 1.600-2 3.200C-2.400 2-3 1.200-3.800.8-5.400.6-6.400 1.700-7 3.200c-.8-1.300-1.700-2.200-3.500-2z" fill="#f6cf1c" stroke-width=".8"/>
<path d="M-1.700-9.500h3.400v5.500h-3.400zM-10.500-8.500l2.500-.2.500 4.500-2.200.2zM10.500-8.500l-2.500-.2-.5 4.500 2.200.2z" fill="#f6cf1c" stroke-width=".8"/>
<path d="M-17-20.500q17-3.500 34 0l-1.200 5.500q-15.800 3-31.600 0z" fill="#f6cf1c"/><g fill="#3d63a8" stroke-width=".6">${[-12.5, -7.6, -2.5, 2.5, 7.6, 12.5].map((x) => `<circle cx="${x}" cy="${(-17.300 - .7 + Math.abs(x) * .045).toFixed(2)}" r="1.450"/>`).join('')}</g></g>`

// Moneda con canto dentado, doble cordón y perfil laureado.
const ORO = `<g ${st(.9)}><circle r="20" fill="#e2b008"/><circle r="19.200" fill="none" stroke-width="1.700" stroke-dasharray="1.100 1.240" stroke-linecap="butt"/><circle r="17.200" fill="#f8d324"/><circle r="15" fill="#efc31a" stroke-width=".7"/>
<circle r="16.100" fill="none" stroke-width=".9" stroke-dasharray=".01 1.950"/><path d="M-9.500 9.500A13.500 13.500 0 0 1-11-7.800" fill="none" stroke="#fff3a3" stroke-width="1.300"/>
<path d="M-6.500 12.200C-3.700 10.200-3.900 7.500-5.500 4.800-8.500 1-9-4.500-6-8.300-3-11.900 3-12.200 5.600-8.600 6.700-7 6.700-5.500 6.300-4.300L8.700-.2C9 .5 8.500.9 7.300 1.100L7.700 2.900 6.900 3.600 7.200 4.700C7.200 6.700 5.500 7.300 3 6.800 2.500 9.500 4 11.200 6 12.200 2.200 14.200-2.800 14.200-6.500 12.200z" fill="#f8d324" stroke-width="1"/>
<path d="M3.600-3.400q1.400-.9 2.400-.1M4-1.900q.9.300 1.500-.2M5.200 3.300l2.200-.3M-2.500 1.300c-1.500.4-1.900 2-.8 2.900M3 6.800C1 6.300-.2 5.200-.8 3.700" fill="none" stroke-width=".8"/>
<g fill="#b98a06" stroke-width=".55">${[[-6.6, -1.500, 70], [-5.900, -4, 45], [-4.300, -6.300, 25], [-1.900, -7.700, 5], [.8, -8.100, -8], [3.300, -7.300, -25]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-1.700 0Q0-1.700 2.300 0 0 1.500-1.700 0z"/>`).join('')}</g><path d="M-6.300.5c-1.600.8-2.500 2.500-2.300 4.300M-6.300.5c0 1.900-.5 3-1.200 4" fill="none" stroke-width=".7"/></g>`

const AS_OROS = `<g ${st(1)}>${[-1, 1].map((s) => `<g transform="scale(${s} 1)"><path d="M8 118C34 116 44 98 42 72 41 56 36 46 30 38" fill="none" stroke="#2f6d0c" stroke-width="2.600"/>${[[40, 60, 10], [42.500, 72, 25], [42, 84, 45], [38, 96, 65], [30, 107, 85], [20, 114, 100], [36, 48, -8]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0C-7-3-9-9-6-14 0-12 2-6 0 0z" fill="#4f9d17"/><path d="M0 0C5-5 5-11 1-16-4-11-4-5 0 0z" fill="#3b7f10"/></g>`).join('')}<circle cx="32" cy="101" r="2.200" fill="#b3121a"/><circle cx="41" cy="77" r="2.200" fill="#b3121a"/><circle cx="37" cy="54" r="2.200" fill="#b3121a"/></g>`).join('')}</g>`
const AS: Record<Suit, string> = {
  oros: `<g transform="translate(50 0)"><g transform="translate(0 10) scale(.86)">${AS_OROS}</g>${T(0, 76, 1.42, 0, ORO)}<g ${st(1.1)}><path d="M-33 126l6-5 0 11-6 5-5-4zM33 126l-6-5 0 11 6 5 5-4z" fill="#8e0c12"/><path d="M-29 119q29 9 58 0v12q-29 9-58 0z" fill="#cf1219"/><path d="M-10 39l-2.500-13 6.500 5L0 22l6 9 6.500-5L10 39z" fill="#f6cf1c"/><path d="M-11 39h22v4h-22z" fill="#f6cf1c"/><g fill="#3d63a8" stroke-width=".7"><circle cx="-6" cy="41" r="1.100"/><circle cy="41" r="1.100"/><circle cx="6" cy="41" r="1.100"/></g><g fill="#cf1219"><circle cx="-12.500" cy="25" r="1.700"/><circle cy="21" r="1.900"/><circle cx="12.500" cy="25" r="1.700"/></g></g><text y="133.300" font-family="Georgia,serif" font-weight="700" font-size="9.500" letter-spacing="1.600" text-anchor="middle" fill="#fff3a3">ZÁPITI</text></g>`,
  copas: `<g transform="translate(50 78)" ${st(1.1)}><path d="M-22 53h44v4.500h-44z" fill="#3d63a8"/><path d="M-17 47.500h34l3 5.500h-40z" fill="#f6cf1c"/><path d="M-5.500 28h11C6 38 9 43.500 17 47.500h-34C-9 43.500-6 38-5.500 28z" fill="#f6cf1c"/><path d="M0 29v18M-3 30c-.5 8-3 13-8 17M3 30c.5 8 3 13 8 17" fill="none" stroke-width=".8"/><ellipse cy="27" rx="8" ry="3" fill="#3d63a8"/><ellipse cy="22" rx="5.500" ry="3" fill="#cf1219"/>
<path d="M-30-14C-28 4-20 16-7 21H7C20 16 28 4 30-14z" fill="#cf1219"/><path d="M12-14h18C28 4 20 16 7 21H2C10 12 13 0 12-14z" fill="#8e0c12" stroke="none"/><path d="M-26-8C-24 3-20 9-15 13" fill="none" stroke="#f0787c" stroke-width="2.200"/>
<path d="M-20 11C-14 18-10 20-7 21H7C10 20 14 18 20 11 16 10 14 12 13 15 12 11 9 9 6.500 10 5 11 4.500 13 4 15 3 11 2 9 0 9S-3 11-4 15C-4.500 13-5 11-6.500 10-9 9-12 11-13 15-14 12-16 10-20 11z" fill="#f6cf1c"/>
<path d="M-28-5q28 7 56 0l-1.500 6q-26.500 6.500-53 0z" fill="#f6cf1c" stroke-width=".9"/><g fill="#3f8d2c" stroke-width=".7">${[-21, -14, -7, 0, 7, 14, 21].map((x) => `<ellipse cx="${x}" cy="${1.300 - x * x * .0055}" rx="1.900" ry="2.300"/>`).join('')}</g>
<path d="M-28-20C-25-36-12-43 0-44 12-43 25-36 28-20q-28 7-56 0z" fill="#d9a90c"/><path d="M-10-42C-16-36-18-27-18-19M10-42C16-36 18-27 18-19M0-44v27" fill="none"/><path d="M-33-21l4-9 5 6 5-8 6 7 6-8 7 7 7-7 6 8 6-7 5 8 5-6 4 9-2.500 8q-30.500 7-61 0z" fill="#f6cf1c"/><g fill="#cf1219" stroke-width=".7">${[-24, -12, 0, 12, 24].map((x) => `<circle cx="${x}" cy="${-14.500 + (3 - Math.abs(x) * .11)}" r="1.900"/>`).join('')}</g>
<path d="M-7-44h14l2-8-5 3-4-6-4 6-5-3z" fill="#f6cf1c"/><path d="M-1.500-55h3v-3c4 1 6-1 5-4-2-1-4 0-5 2 1-4 0-7-1.500-9-1.500 2-2.500 5-1.500 9-1-2-3-3-5-2-1 3 1 5 5 4z" fill="#3f8d2c"/></g>`,
  espadas: T(50, 77, 1.22, -29, ESPADA), bastos: T(49, 77, 1.24, -28, basto('v')),
}
/** Colores de las figuras de cada palo: ropa, su sombra, su luz, calzas, sombra de las calzas, capa y su sombra. */
const TRAJE: Record<Suit, readonly [string, string, string, string, string, string, string]> = {
  oros: ['#f0c419', '#c08f0a', '#fbe680', '#f0c419', '#c08f0a', '#b3121a', '#7c0a10'],
  copas: ['#c4161d', '#8a0c12', '#e8555b', '#c4161d', '#8a0c12', '#a30f17', '#6d080d'],
  espadas: ['#6f9fd8', '#3f6fb0', '#b9d5f3', '#6f9fd8', '#3f6fb0', '#b3121a', '#7c0a10'],
  bastos: ['#f0c419', '#c08f0a', '#fbe680', '#b3121a', '#7c0a10', '#3f8512', '#275c08'],
}
const PIEL = '#f2c49c', PIEL2 = '#d99a70'
const suelo = (x: number, r: number) => `<ellipse cx="${x}" cy="143" rx="${r}" ry="3.600" fill="#c99a5b" opacity=".55" stroke="none"/><ellipse cx="${x}" cy="142.600" rx="${r * .62}" ry="2.200" fill="#8a5a24" opacity=".55" stroke="none"/>`
/** Cara de tres cuartos; `s` = -1 mira a la izquierda. */
const cara = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="M-5.600-6C-6.200 1-5 6 .3 8.800 5 6.600 6.600 1.500 6.100-6z" fill="${PIEL}"/><path d="M-5.600-6C-6.200 1-5 6 .3 8.800-1.900 5-3-1-2.700-6z" fill="${PIEL2}" stroke="none"/><path d="M-2.700-2.300q1.500-1.100 2.900-.1M2.500-2.400q1.400-1 2.700 0" stroke-width="1" fill="none"/><path d="M-2.700-.9h2.900M2.400-.9h2.500" stroke-width=".7"/><g fill="${K}" stroke="none"><ellipse cx="-1.200" cy="-.2" rx=".85" ry=".95"/><ellipse cx="3.600" cy="-.2" rx=".75" ry=".95"/></g><path d="M1.500-.8l1.200 3.500-1.500.4" stroke-width=".7" fill="none"/><path d="M-.6 5.200q1.600.9 3.200-.1" stroke="#9c2a22" stroke-width="1.100" fill="none"/></g>`
const boina = (x: number, y: number, s: number, c: string, d: string) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="M4-3.500C8-9 13-10 15.500-7c1.500 2-.5 5-4 5.200C8.500-1.600 6-2 4-1z" fill="#f4efe0"/><path d="M6-3.200q4-3 7.500-3.300M7.500-1.900q3-1 5-2.600" stroke-width=".6" fill="none"/><path d="M-9.500 1.500C-11-4-5-7.500 1-7.200 7-7 10.500-3.500 9 1.500 3-.8-3.500-.8-9.500 1.500z" fill="${c}"/><path d="M-9.500 1.500C-11-4-5-7.500 1-7.200-4-5.500-6-3-5.800.4z" fill="${d}" stroke="none"/><path d="M-8 .9C-3-1.200 3-1.200 7.800.8L7.300 3C3 1.400-3 1.400-7.600 3z" fill="#f6cf1c" stroke-width=".8"/></g>`
const mano = (x: number, y: number, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-3.200-2.600C-1-3.900 2-3.700 3.200-2.300 4 .3 3.400 2.800 1.800 3.500-.6 4.100-3 3.300-3.500 1.200z" fill="${PIEL}"/><path d="M-3-.9h3.700M-3.200.9h3.700M-2.700 2.500H.6" stroke-width=".6"/></g>`
/** El símbolo que sujeta la figura, con la mano en (x, y). En oros y copas queda en el aire, como en la baraja. */
const lleva = (palo: Suit, x: number, y: number, giro = 0) => palo === 'espadas' ? T(x, y, .6, giro, `<g transform="rotate(180) translate(0 40)">${ESPADA}</g>`) : T(x, y, .56, giro, `<g transform="translate(0 -36)">${basto('v')}</g>`)
const flota = (palo: Suit, x: number, y: number) => palo === 'oros' ? T(x, y, .62, 0, ORO) : T(x, y, .62, 0, COPA)
const aire = (palo: Suit) => palo === 'oros' || palo === 'copas'

function sota(palo: Suit) {
  const [r, r2, r3, c, c2, m, m2] = TRAJE[palo], al = aire(palo)
  const brazo = al
    ? `<path d="M45 51C38 52 34 57 31 63L25.500 57.500 22.500 60.500 30 70.500C32 72.300 34.500 72 36 70L46 61z" fill="${r}"/><path d="M36 70L46 61 45.500 57C40 60 36 64 33 69z" fill="${r2}" stroke="none"/><path d="M28.500 60.800l-3.200 3.200" stroke-width="2.600"/><path d="M28.500 60.800l-3.200 3.200" stroke="#f4efe0" stroke-width="1.300"/><path d="M26 58.500C24 57 23.500 54.500 23 52.500L21.300 52.900 21.200 55.400 17.500 53.500 16.800 55 20.300 58.500C21.300 60 22.500 60.800 23.700 61z" fill="${PIEL}"/>`
    : `<path d="M45 51C38 52 34 59 31.500 67L25 74.500 28.500 79 36.500 72.500C40 68 43 64 46 61z" fill="${r}"/><path d="M36.500 72.500C40 68 43 64 46 61L45.500 56C41 60 37 66 34 74z" fill="${r2}" stroke="none"/>`
  const manga = `<path d="M38 53.500C40 49.500 45 48.500 48 51L46.500 62C42.500 63.500 38.500 61.500 37.500 59z" fill="${m}"/><path d="M40.500 53l-.6 7M43.500 51.500l-.6 10" stroke="#f6cf1c" stroke-width="1.300"/>`
  return `<g ${st(1.1)}>${suelo(54, 25)}
<path d="M44 52C35 63 31 80 32 101 37 103.500 42 102 46 98L52 58z" fill="${m}"/><path d="M44 52C35 63 31 80 32 101 34 101.900 35.500 102 37 101.800 37 84 40 68 47 58z" fill="${m2}" stroke="none"/>
<path d="M54.500 92C54 104 55.500 112 56.500 121 57.200 128 58 133 58.500 138.500L64 138.500C64.200 131 65.500 125 65 118 66.200 108 66 100 65 92z" fill="${c}"/><path d="M54.500 92C54 104 55.500 112 56.500 121 57.200 128 58 133 58.500 138.500L60.500 138.500C59 122 58.500 106 59.500 92z" fill="${c2}" stroke="none"/>
<path d="M44.500 92C43.500 104 44.500 112 45.500 120 45.200 128 44.500 133 44 138.500L49.500 138.500C51 130 53 123 52.800 114 54 106 55 99 55 92z" fill="${c}"/><path d="M44.500 92C43.500 104 44.500 112 45.500 120 45.200 128 44.500 133 44 138.500L46 138.500C48 122 48 106 49 92z" fill="${c2}" stroke="none"/><path d="M46.500 118.500q3 1.500 5.500 0M57.500 118.500q3.500 1.500 6.500 0" stroke-width=".7" fill="none"/>
<path d="M44.200 136.500C41 139 37 140.500 35.500 143.500H49C50.300 141.500 50 139 49.600 136.500 48 138 46 138 44.200 136.500z" fill="#3a2418"/><path d="M58.200 136.500C58 139.500 58.500 142 60 143.500H73C71 140 67 139 64.200 136.500 62 138 60 138 58.200 136.500z" fill="#3a2418"/>
<path d="M44.500 51.500Q54 47 65 51.500L63.500 75H45.500z" fill="${r}"/><path d="M44.500 51.500L45.500 75H50C48.500 67 48.500 58 50 49.500z" fill="${r2}" stroke="none"/><path d="M58 52.500q1.500 10 .5 20" stroke="${r3}" stroke-width="1.600" fill="none"/><path d="M54.500 52v22" stroke-width=".7"/><g fill="#f6cf1c" stroke-width=".6"><circle cx="54.500" cy="57" r="1.100"/><circle cx="54.500" cy="62.500" r="1.100"/><circle cx="54.500" cy="68" r="1.100"/></g>
<path d="M45 76C39 83 38.500 91 41.500 96.500 50 99.500 60 99.500 68.500 96.500 71.500 91 70 83 64 76z" fill="${r}"/><g fill="${m}" stroke-width=".8"><path d="M46.500 76C42.500 83 42 91 43.500 97L48 97.900C46.700 91 47.500 83 49.500 76z"/><path d="M53 76C51.700 83 51.700 91 52.500 98.500L57.500 98.500C58.200 91 58 83 56.500 76z"/><path d="M60 76C62 83 63 91 62.300 97.900L66.800 97C68 91 67 83 63 76z"/></g>
<path d="M44.800 73.500q10 2.500 19.500 0v3.600q-10 2.500-19.500 0z" fill="#f6cf1c"/><path d="M52.500 74.300h4v3.600h-4z" fill="${m}" stroke-width=".7"/>
<path d="M64 51.500C70 52 74 58 76.500 65.500 74 71 69.500 75.500 65.500 78.500L62.500 75.500C65.500 72 68 69 69 66L62.500 60z" fill="${r}"/><path d="M69 66L62.500 60 62.800 55C67 58 71 62 72.500 66.500 70 71 67 74.500 64 77L62.500 75.500C65.500 72 68 69 69 66z" fill="${r2}" stroke="none"/><path d="M61.500 50.500C65 48.500 70 50 71.700 54.500L69.500 61.500C66.500 62.500 63 62 61.500 60.500z" fill="${m}"/><path d="M65 50.800l.3 10.700M68 52l.2 9" stroke="#f6cf1c" stroke-width="1.300"/>${mano(64.500, 77, 40)}
<path d="M50.500 42h8v7h-8z" fill="${PIEL2}"/><path d="M45.500 50C48 46 51 45.500 54.500 47.500 58 45.500 61 46 63.500 50 60 53.500 57.500 52.500 54.500 51 51.500 52.500 49 53.500 45.500 50z" fill="#f7f3e6"/><path d="M49 47.500l1.200 3.800M52 47l.7 4M57 47l-.7 4M60 47.500l-1.200 3.800" stroke-width=".6"/>
<path d="M46.500 31C45 38 45.500 43 47.500 46.500 50 46 51 44 50.500 41L58.500 41C58.500 44 60 46 62 46.500 64 43 64 37 62.500 31z" fill="#7a4522"/>${cara(54.500, 36.500, -1)}${boina(54.500, 30.500, 1, r === '#c4161d' ? '#c4161d' : m, m2)}
${al ? flota(palo, 23, 40) + brazo + manga : brazo + manga + lleva(palo, 27.500, 77.500, palo === 'espadas' ? -3 : -6) + mano(27.500, 77.500)}</g>`
}

function caballo(palo: Suit) {
  const [r, r2, r3, c, c2, m] = TRAJE[palo], al = aire(palo), h = '#b0683a', h2 = '#83461f', h3 = '#d0905c', crin = '#5a2f16'
  return `<g transform="translate(-.5 13) scale(.9)" ${st(1.1)}>${suelo(64, 27)}
<path d="M86 90C94 92 95.500 102 92.500 112 91.500 116 92.500 119 94 121 89 121.500 86 117 86.500 110 87 103 85 98 82 95z" fill="${crin}"/>
<path d="M48 102C44 110 41 117 41.500 124.500L36.500 131.500 41.500 134 47 126.500C49 118 53 112 57 107z" fill="${h2}"/><path d="M36.500 131.500L41.500 134 38.500 138.300 32.500 135z" fill="#24140d"/>
<path d="M67 104C63 112 62 118 63.500 124L61 138.500H67.500C70 131 71 125 70.500 120 74 116 77 112 78 107z" fill="${h2}"/><path d="M61 138L67.600 138 68 142.800H58.500z" fill="#24140d"/>
<path d="M30.500 58C38 59.500 43 67 48 80 58 84 70 81.500 79 84 88.500 86.500 91.500 96 88.500 106 87.500 112 89.500 117 88.500 122 87.500 128 86 133 85.500 138.500H78.500C79 131 80 126 79.500 121 75 117 70.500 113 69 108.500 61 112.500 52 112 45.500 108 41 112.500 35 112.500 28.500 109L27.500 119 21 118.500 20.500 104.500C23 100 31 99 36.500 97 31.500 91 31 85 31.500 78.500 28 81.500 24 84 19.500 84 15 84 13.500 80 14.500 76.500 17.500 69 21.500 62 26 58.500L26.500 51.500 30 56.500z" fill="${h}"/>
<path d="M69 108.500C61 112.500 52 112 45.500 108 41 112.500 35 112.500 28.500 109L28 113C24 111 24 107 27 105 35 106.500 41 104 44 100 52 106 63 106 71 102 78 107 82 112 83.500 119 84 126 82.500 132 82 138.500H78.500C79 131 80 126 79.500 121 75 117 70.500 113 69 108.500zM31.500 78.500C28 81.500 24 84 19.500 84 22 81.500 27 78 30 73 33 78 34 90 40 97L36.500 97C31.500 91 31 85 31.500 78.500z" fill="${h2}" stroke="none"/><path d="M80 87C85 89 87 94 86 101M19 73C21 68 24 64 27 62" stroke="${h3}" stroke-width="2" fill="none"/>
<path d="M27.700 118.500L20.900 118 19.500 123.500 27.500 124zM78.500 138H85.600L87.500 142.800H76z" fill="#24140d"/>
<path d="M29.500 55.500C33 53.500 39 57 42.500 63 46.500 69 50 76 51.500 82.500 47 82.500 44.500 80 43 77 42.500 79 41 79.500 39.500 79 40 75 38.500 72.500 37 71 36.500 73 35.500 73.500 34 73.500 35 68 32.500 63 28.500 60.500z" fill="${crin}"/>
<path d="M23.500 65.500l2.800 1.800-1.100 1.900-2.800-1.500z" fill="#fff" stroke-width=".8"/><circle cx="24.700" cy="67.200" r=".9" fill="${K}" stroke="none"/><circle cx="16.700" cy="78" r="1" fill="${K}" stroke="none"/><path d="M15.500 81.500q3 .5 5-1" stroke-width=".8" fill="none"/>
<path d="M21 69.500L25.500 79M17.500 72.500C20 73.500 21.500 75 22.500 77.500M22 62.500C26 64 30 68 31.500 73" stroke="#7c0a10" stroke-width="1.700" fill="none"/><path d="M24.500 78.500C34 86 45 88 53 82" stroke="#7c0a10" stroke-width="1.900" fill="none"/><path d="M34 90C42 96 47 95 53 91" stroke="#7c0a10" stroke-width="2.200" fill="none"/><g fill="#f6cf1c" stroke-width=".6"><circle cx="24.500" cy="78.500" r="1.400"/><circle cx="43.500" cy="94.700" r="1.500"/></g>
<path d="M50 81C58 84 68 83.500 75.500 82.500L78 101C69 104.500 58 104.500 50.500 101.500z" fill="${palo === 'bastos' || palo === 'oros' ? '#3f8512' : '#b3121a'}"/><path d="M50.300 97C58 100 69 100 77.500 96.700L78 101C69 104.500 58 104.500 50.500 101.500z" fill="#f6cf1c"/>
<path d="M56 78C54 86 53.500 93 55 100L54.500 110 61.500 110.500 62.500 100C66.500 94 70 88 71 80z" fill="${c}"/><path d="M56 78C54 86 53.500 93 55 100L54.500 110 57 110.200C57.500 100 58 88 61 79z" fill="${c2}" stroke="none"/><path d="M54.600 104.500L62.200 105 61.800 112C60 114.500 53 115.500 49.500 115 49.500 112.500 53 111.500 54.300 110z" fill="#24140d"/>
<path d="M51 49.500Q60 45.500 71 49.500C73 60 73 71 71.500 80 65 83.500 58 83 53.500 80 52 70 50.500 60 51 49.500z" fill="${r}"/><path d="M51 49.500C50.500 60 52 70 53.500 80 55 81 56.500 81.600 58 82 56.500 71 55.500 59 57 47.600z" fill="${r2}" stroke="none"/><path d="M67 52q2 12 .5 25" stroke="${r3}" stroke-width="1.700" fill="none"/><path d="M53 50.500L70 74" stroke-width="4.200"/><path d="M53 50.500L70 74" stroke="${m}" stroke-width="2.600"/><path d="M53 76.500q9 4 19 0l-.4 4q-9 4-18 0z" fill="#f6cf1c"/>
<path d="M52.500 50C46 51 43.500 57 43 63L36.500 70 40 74 48 68C51 65 52.500 62 53 59z" fill="${r}"/><path d="M48 68C51 65 52.500 62 53 59L52.800 55C49 58 46.500 63 43 71.500z" fill="${r2}" stroke="none"/>${mano(37.500, 73, -30)}
<path d="M56 41.500h8v6h-8z" fill="${PIEL2}"/><path d="M50 49.500C54 45.500 66 45.500 71 49.500L68.500 53 65.500 51 62.500 54 59.500 51 56 53.500 53.500 50.800z" fill="${r3}"/>
<path d="M53 31C51.500 37 52 42 53.500 45 56 44.500 57.500 42.500 57 40L64.500 40C64 43 66 45 68 45 70 42 70 36 69 31z" fill="#5a2f16"/>${cara(60.500, 36, -1)}<path d="M59 43.800q1.200 2.600 2.600 0z" fill="#5a2f16" stroke-width=".7"/>${boina(60.500, 30, 1, r, r2)}
${al ? `<path d="M69.500 49.500C76 51 79 57 80.500 63L82 72 77 74 72.500 66 69 60z" fill="${r}"/><path d="M69 60L72.500 66 77 74 78.500 73.400C77 66 74 59 70 55z" fill="${r2}" stroke="none"/>${mano(79.500, 75, 80)}${flota(palo, 83, 34)}`
    : `<path d="M69.500 49.500C76 51 80 56 82 62L85.500 66 82 70.500 76 67.500C73 65 70 62 69 60z" fill="${r}"/><path d="M82 70.500L76 67.500C73 65 70 62 69 60L69.500 55.500C74 60 79 65 83.500 68.500z" fill="${r2}" stroke="none"/>${lleva(palo, 85, 68.500, palo === 'espadas' ? 3 : 6)}${mano(85, 68.500)}`}</g>`
}

function rey(palo: Suit) {
  const [r, r2, r3, , , m, m2] = TRAJE[palo], al = aire(palo), capa = palo === 'espadas' ? ['#3f8512', '#275c08'] : palo === 'oros' ? ['#c98f12', '#94690a'] : [m, m2]
  const rizos = '#a9a49b', rizos2 = '#7e786f'
  return `<g ${st(1.1)}>${suelo(51, 31)}
<path d="M34 54C24 68 21 100 22.500 134 26 138 30 137 33 134L42 62zM66 54C77 68 80.500 100 79.500 134 76 138 72 137 69 134L58 62z" fill="${capa[0]}"/><path d="M34 54C24 68 21 100 22.500 134 23.500 135.200 24.500 135.900 25.600 136.300 26.500 105 30 78 39 62zM79.500 134C78.500 135.200 77.500 135.900 76.500 136.300 76 105 72 78 61 62L66 54C77 68 80.500 100 79.500 134z" fill="${capa[1]}" stroke="none"/>
<path d="M37 138C33 139 30 140.500 29.500 143.300H45L46 138zM63 138C67 139 70.500 140.500 71 143.300H56L55 138z" fill="#8a0c12"/>
<path d="M36 60C33 84 31.500 112 31.500 139.500 44 142.500 58 142.500 70.500 139.500 70.500 112 68 84 65 60z" fill="${r}"/><path d="M36 60C33 84 31.500 112 31.500 139.500L38 140.700C38 118 39.500 96 43.500 80zM58 90C62 104 63 122 62 141.200L70.500 139.500C70.500 112 68 84 65 60z" fill="${r2}" stroke="none"/><path d="M46 92C44 106 43 122 43.500 137M53 96q1.500 20 0 42" stroke="${r3}" stroke-width="1.700" fill="none"/><path d="M49.500 88C48 104 47.500 122 48.500 141" stroke-width=".8" fill="none"/>
<path d="M31.600 133q19.500 5.500 38.800 0l.1 6.500q-19.500 5-39 0z" fill="#f6cf1c"/><g fill="${m}" stroke-width=".6">${[37, 44, 51, 58, 65].map((x) => `<circle cx="${x}" cy="${137.300 + (x === 51 ? .6 : x === 44 || x === 58 ? .4 : -.2)}" r="1.350"/>`).join('')}</g>
<path d="M39.500 66h23L64 81q-13 4-26 0z" fill="#f6cf1c"/><path d="M39 71.500q12 3 24 0M38.500 76.500q12.500 3.400 25 0M44 67v14.500M51 67.500v15M58 67v14.500" stroke="#94700a" stroke-width=".8" fill="none"/><path d="M38 80.500q13 4.500 26 0l.6 4.500q-13.500 4.500-27.200 0z" fill="${m}"/><circle cx="51" cy="85.200" r="2.500" fill="#f6cf1c"/>
<path d="M66 60C73 62 77 70 77.500 79 76 87 69 92 59 93.500L55 88C61 86 66 82 66.500 79z" fill="${capa[0]}"/><path d="M66.500 79C66 82 61 86 55 88L56.700 90.400C64 89 71 85 73 79 72.500 72 70 66 65 63z" fill="${capa[1]}" stroke="none"/><path d="M58.700 86.200l3.300 6.200" stroke-width="3.400"/><path d="M58.700 86.200l3.300 6.200" stroke="#f7f3e6" stroke-width="1.800"/>${mano(56, 90.500, 165)}
<path d="M31 63C31 55 40 51.500 51 51.500S71 55 71.500 63C66 70.500 59 72.500 51 72.500S36 70.500 31 63z" fill="#fbf8ee"/><path d="M31 63C36 70.500 43 72.500 51 72.500S66 70.500 71.500 63C71.500 61.500 71 60.200 70.200 59 65 65.500 58 67.500 51 67.500S37 65.500 32 59.200C31.300 60.300 31 61.600 31 63z" fill="#d9d2c0" stroke="none"/><g fill="${K}" stroke="none">${[[36, 62], [41, 66.500], [47.500, 69.300], [55, 69.300], [61.500, 66.500], [66.500, 62], [39, 58.500], [63.500, 58.500]].map(([x, y]) => `<path d="M${x}${y < 0 ? '' : ' '}${y}l1 2.600h-2z"/>`).join('')}</g>
<path d="M40.500 32C36.500 40 36.500 50 40 57 43.500 58.500 46 56 46 52H56C56 56 58.500 58.500 62 57 65.500 50 65.500 40 61.500 32z" fill="${rizos}"/><path d="M40.500 32C36.500 40 36.500 50 40 57 41.500 57.700 43 57.500 44 56.500 41 48 41 40 43.500 32z" fill="${rizos2}" stroke="none"/><path d="M39.700 40q-1.500 6 .8 12M62.300 40q1.500 6-.8 12" stroke-width=".7" fill="none"/>
${cara(51, 38.500, 1)}<path d="M44.500 40.500C45 48 47 55 51.300 59.500 55.500 55 57.700 48 57.800 40.500 56.500 43 55 43.700 53.300 42.700 52 41.900 50.500 41.900 49.200 42.700 47.500 43.700 45.700 43 44.500 40.500z" fill="${rizos}"/><path d="M44.500 40.500C45 48 47 55 51.300 59.500 49 53 48 47.500 47.800 43.200 46.500 43 45.300 42 44.500 40.500z" fill="${rizos2}" stroke="none"/><path d="M49.500 45.200q1.800 1 3.600 0" stroke="#9c2a22" stroke-width="1.400" fill="none"/><path d="M51.300 48v8M54 47.500q-.3 4-1.500 6.500" stroke-width=".6" fill="none"/>
<path d="M39.500 33.500L36.500 20 43 25.500 45.500 16.500 49 24 51 13.500 53 24 56.500 16.500 59 25.500 65.500 20 62.500 33.500Q51 37 39.500 33.500z" fill="#f6cf1c"/><path d="M39.500 33.500L36.500 20 43 25.500 43.500 34.500z" fill="#c08f0a" stroke="none"/><path d="M39 30.200q12 3.500 24 0" stroke-width=".8" fill="none"/><g stroke-width=".7"><g fill="#b3121a"><circle cx="36.500" cy="19.500" r="1.400"/><circle cx="51" cy="13" r="1.600"/><circle cx="65.500" cy="19.500" r="1.400"/><circle cx="51" cy="28" r="1.500"/></g><g fill="#3f8512"><circle cx="45.500" cy="16" r="1.400"/><circle cx="56.500" cy="16" r="1.400"/><circle cx="44" cy="28.600" r="1.200"/><circle cx="58" cy="28.600" r="1.200"/></g></g>
${al ? `<path d="M36 60C29 62 25 70 24.500 78 24.500 82 26 85 29 86.500L36 82 33.500 77 40 70z" fill="${capa[0]}"/><path d="M29 86.500L36 82 33.500 77 40 70 38 65C32 69 28.500 76 27.500 85.500z" fill="${capa[1]}" stroke="none"/>${mano(33.500, 80.500, -35)}${flota(palo, 79, 34)}`
    : `<path d="M36 60C29 62 24.500 70 24 77L27 85 33.500 83.500 34 77 40 70z" fill="${capa[0]}"/><path d="M33.500 83.500L34 77 40 70 38 65C32 69 29 76 29.500 84.400z" fill="${capa[1]}" stroke="none"/>${lleva(palo, 27, 84, palo === 'espadas' ? -5 : -7)}${mano(27.500, 83.500)}`}</g>`
}
const figura = (n: Rank, palo: Suit) => n === 10 ? sota(palo) : n === 11 ? caballo(palo) : rey(palo)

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
const BAS: Record<number, [...Giro, Tono][]> = {
  2: [[29, 77, 1.22, 0, 'v'], [71, 77, 1.22, 180, 'r']], 3: [[50, 77, 1.22, 180, 'r'], [50, 77, 1.22, 31, 'v'], [50, 77, 1.22, -31, 'o']],
  4: [[29, 39, .60, -32, 'v'], [71, 39, .60, 32, 'r'], [29, 115, .60, 212, 'r'], [71, 115, .60, 148, 'v']],
  5: [[29, 39, .56, 212, 'v'], [71, 39, .56, 148, 'r'], [50, 77, .54, -90, 'o'], [29, 115, .56, -32, 'r'], [71, 115, .56, 32, 'v']],
  6: [[23, 41, .56, 0, 'r'], [50, 41, .56, 180, 'v'], [77, 41, .56, 0, 'r'], [23, 113, .56, 180, 'v'], [50, 113, .56, 0, 'r'], [77, 113, .56, 180, 'v']],
  7: [[23, 38, .52, 0, 'r'], [50, 38, .52, 180, 'v'], [77, 38, .52, 0, 'r'], [50, 77, .5, -90, 'o'], [23, 116, .52, 180, 'v'], [50, 116, .52, 0, 'r'], [77, 116, .52, 180, 'v']],
}
function simbolos(n: Rank, palo: Suit) {
  if (n >= 10) return figura(n, palo)
  if (n === 1) return AS[palo]
  if (palo === 'espadas') return ESP[n].map(([x, y, s, r]) => T(x, y, s, r, ESPADA)).join('')
  if (palo === 'bastos') return BAS[n].map(([x, y, s, r, t]) => T(x, y, s, r, basto(t))).join('')
  const base: [number, string] = palo === 'oros' ? [.78, ORO] : [.80, COPA]
  return PUNTOS[n].map(([x, y, s = n > 5 ? .92 : 1]) => T(x, y, (n < 4 ? 1.32 : 1) * base[0] * s, 0, base[1])).join('')
}
// La «pinta»: cortes del marco que delatan el palo.
const CORTES: Record<Suit, number[]> = { oros: [], copas: [50], espadas: [36, 64], bastos: [29, 50, 71] }
function marco(palo: Suit) {
  const e = (y: number) => { const s = [8, ...CORTES[palo].flatMap((x) => [x - 5, x + 5]), 92]; return Array.from({ length: s.length / 2 }, (_, i) => `M${s[i * 2]} ${y}H${s[i * 2 + 1]}`).join('') }
  return `<path d="${e(8)}${e(146)}M8 8V146M92 8V146" fill="none" stroke="#6d6a35" stroke-width="1.100"/>`
}
const PAPEL = '#fffaf0'
/** Dibujo de una carta sobre 100 × 154. Con `solo`, solo los símbolos: sirve para calcular el relieve. */
export function naipe(n: Rank, palo: Suit, solo = false): string {
  if (solo) return simbolos(n, palo)
  const num = (r: number) => `<g transform="rotate(${r} 50 77)"><rect x="3" y="4.500" width="${n > 9 ? 17 : 11}" height="17" fill="${PAPEL}"/><text x="${n > 9 ? 3.500 : 4}" y="18" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="15" letter-spacing="${n > 9 ? -.8 : 0}" fill="${K}">${n}</text></g>`
  return `<rect width="100" height="154" fill="${PAPEL}"/>${marco(palo)}${simbolos(n, palo)}${num(0)}${num(180)}`
}
export function dorso(): string {
  const r = []
  for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) r.push(`<g transform="translate(${8 + x * 12} ${11 + y * 12})"><path d="M0-6L6 0 0 6-6 0z" fill="none" stroke="#f0d9a0" stroke-width=".7"/><path d="M0-2.600q2.200 2.600 0 5.200-2.200-2.600 0-5.200z" fill="#f0d9a0"/></g>`)
  return `<rect width="100" height="154" fill="${PAPEL}"/><rect x="6" y="6" width="88" height="142" rx="4" fill="#8f2618"/>${r.join('')}<path d="M0 0H100V154H0zM10 6a4 4 0 0 0-4 4V144a4 4 0 0 0 4 4H90a4 4 0 0 0 4-4V10a4 4 0 0 0-4-4z" fill="${PAPEL}" fill-rule="evenodd"/>`
}
/** El dibujo como SVG suelto, para pintarlo en un lienzo. */
export const svgSuelto = (dibujo: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 154" width="500" height="770">${dibujo}</svg>`
