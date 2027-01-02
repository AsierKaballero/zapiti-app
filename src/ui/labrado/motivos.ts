import type { Labor, Labrador, Trazo } from './relieve'

/**
 * Motivos de la Sierra de Gata que comparten tapetes, reversos y chinos. Cada uno se dibuja alrededor del origen,
 * hacia arriba, y mide unas 100 unidades de alto si no dice otra cosa.
 */
export const circulo = (r: number, x = 0, y = 0): Trazo => (c) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832) }
export const marco = (l: Labrador, m: number, r: number): Trazo => (c) => c.roundRect(m, m, l.W - 2 * m, l.H - 2 * m, r)
const gota = (largo: number, ancho: number): Trazo => (c) => { c.moveTo(0, 0); c.quadraticCurveTo(ancho, -largo * .5, 0, -largo); c.quadraticCurveTo(-ancho, -largo * .5, 0, 0) }

/** Hoja lanceolada con su nervio, desde el origen hacia arriba. */
export function hoja(l: Labrador, labor: Labor, largo: number, ancho = largo * .3) {
  l.labra(labor, gota(largo, ancho))
  l.labra({ alto: labor.alto * .35, linea: Math.max(1.2, largo * .035) }, (c) => { c.moveTo(0, -largo * .08); c.lineTo(0, -largo * .86) })
}

/** Rama de olivo de unas 120 unidades, con sus aceitunas. */
export function olivo(l: Labrador, hojas: Labor, fruto: Labor, tallo: Labor) {
  l.labra({ ...tallo, linea: 4 }, (c) => { c.moveTo(0, 0); c.quadraticCurveTo(10, -60, 0, -122) })
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) l.en(4 * Math.sin(i * .8), -14 - i * 22 - (s > 0 ? 9 : 0), s * (.95 - i * .1), 1, () => hoja(l, hojas, 46 - i * 3, 11))
  l.en(0, -118, 0, 1, () => hoja(l, hojas, 40, 10))
  for (const [x, y] of [[13, -34], [-12, -58], [14, -82]]) { l.labra(fruto, (c) => c.ellipse(x, y, 7.5, 10.5, .2, 0, 6.2832)); l.labra({ ...fruto, alto: 1, color: fruto.color && '#ffffff', tinte: .35 }, circulo(2, x - 2, y - 4)) }
}

/** Hoja de encina y dos bellotas. */
export function encina(l: Labrador, hojas: Labor, fruto: Labor, capuchon: Labor) {
  for (const g of [-1.15, 0, 1.15]) l.en(0, 8, g, 1, () => {
    l.labra(hojas, (c) => { c.moveTo(0, 0); for (const s of [1, -1]) { c.moveTo(0, 0); for (let i = 0; i < 4; i++) c.quadraticCurveTo(s * (26 - i * 3), -(i + .5) * 20, s * (i < 3 ? 9 : 0), -(i + 1) * 20) } })
    l.labra({ alto: hojas.alto * .3, linea: 2.4 }, (c) => { c.moveTo(0, -4); c.lineTo(0, -70) })
  })
  for (const s of [-1, 1]) l.en(s * 15, 12, -s * .35, 1, () => bellota(l, fruto, capuchon, .62))
}
/** Una bellota que cuelga. */
export function bellota(l: Labrador, fruto: Labor, capuchon: Labor, e = 1) {
  l.en(0, 0, 0, e, () => {
    l.labra(fruto, (c) => { c.moveTo(-19, 0); c.bezierCurveTo(-21, 28, -8, 42, 0, 50); c.bezierCurveTo(8, 42, 21, 28, 19, 0) })
    l.labra(capuchon, (c) => { c.moveTo(-24, 3); c.bezierCurveTo(-22, -24, 22, -24, 24, 3); c.closePath() })
    for (let i = -2; i < 3; i++) l.labra({ alto: capuchon.alto * .3, linea: 2 }, (c) => { c.moveTo(i * 8 - 4, -2); c.lineTo(i * 6 + 4, -14) })
    l.labra({ ...capuchon, linea: 5 }, (c) => { c.moveTo(0, -17); c.quadraticCurveTo(1, -26, 7, -30) })
  })
}

/** Flor de pétalos redondos: jara, azahar o la de un mantón, según los colores. */
export function flor(l: Labrador, petalo: Labor, centro: Labor, { petalos = 5, r = 40, mancha }: { petalos?: number; r?: number; mancha?: string } = {}) {
  for (let i = 0; i < petalos; i++) l.en(0, 0, (i * 6.2832) / petalos, 1, () => {
    l.labra(petalo, (c) => { c.moveTo(0, 0); c.bezierCurveTo(r * .75, -r * .25, r * .62, -r * 1.1, 0, -r); c.bezierCurveTo(-r * .62, -r * 1.1, -r * .75, -r * .25, 0, 0) })
    l.labra({ alto: petalo.alto * .45, linea: Math.max(1.2, r * .04) }, (c) => { c.moveTo(0, -r * .25); c.lineTo(0, -r * .78) })
    if (mancha) l.labra({ alto: petalo.alto, color: mancha }, (c) => c.ellipse(0, -r * .38, r * .09, r * .15, 0, 0, 6.2832))
  })
  l.labra(centro, circulo(r * .24))
  for (let i = 0; i < 8; i++) l.labra({ ...centro, alto: 1 }, circulo(r * .05, Math.cos(i * .785) * r * .15, Math.sin(i * .785) * r * .15))
}

/** Clavel rizado, visto de lado, con su cáliz. */
export function clavel(l: Labrador, petalo: Labor, claro: Labor, verde: Labor) {
  l.labra({ ...verde, linea: 5 }, (c) => { c.moveTo(0, 62); c.quadraticCurveTo(-5, 30, 0, 8) })
  for (let fila = 2; fila >= 0; fila--) { const n = 3 + fila * 2; for (let i = 0; i < n; i++) l.en(0, 0, (i - (n - 1) / 2) * (1.9 / n), 1, () => { const a = 26 + fila * 14; l.labra(fila % 2 ? claro : petalo, (c) => { c.moveTo(0, 0); c.lineTo(11, -a * .8); c.lineTo(6, -a * .9); c.lineTo(3, -a * 1.02); c.lineTo(-2, -a * .92); c.lineTo(-7, -a); c.lineTo(-11, -a * .8); c.closePath() }) }) }
  l.labra(verde, (c) => { c.moveTo(-9, -8); c.quadraticCurveTo(-11, 14, 0, 20); c.quadraticCurveTo(11, 14, 9, -8); c.quadraticCurveTo(0, 2, -9, -8) })
}

/** Abeja vista desde arriba. */
export function abeja(l: Labrador, cuerpo: Labor, raya: Labor, ala: Labor) {
  for (const s of [-1, 1]) for (const [g, a] of [[.9, 44], [1.5, 32]]) l.en(0, -8, s * g, 1, () => l.labra(ala, gota(a, 15)))
  l.labra(cuerpo, (c) => c.ellipse(0, 14, 14, 25, 0, 0, 6.2832)); l.labra(raya, circulo(11, 0, -15))
  for (const y of [4, 15, 26]) l.labra({ ...raya, linea: 5 }, (c) => { const a = Math.sqrt(Math.max(0, 1 - ((y - 14) / 25) ** 2)) * 12; c.moveTo(-a, y); c.quadraticCurveTo(0, y + 4, a, y) })
  for (const s of [-1, 1]) l.labra({ ...raya, linea: 2.4 }, (c) => { c.moveTo(s * 4, -24); c.quadraticCurveTo(s * 6, -33, s * 12, -36) })
}

/** Trucha de costado, mirando a la derecha. */
export function trucha(l: Labrador, cuerpo: Labor, aleta: Labor, mota: Labor) {
  l.labra(aleta, (c) => { c.moveTo(-44, 0); c.quadraticCurveTo(-60, -20, -72, -20); c.quadraticCurveTo(-62, 0, -72, 20); c.quadraticCurveTo(-60, 20, -44, 0); c.moveTo(-8, -14); c.quadraticCurveTo(2, -32, 18, -28); c.quadraticCurveTo(14, -18, 18, -12); c.moveTo(-4, 14); c.quadraticCurveTo(-10, 26, -2, 30); c.lineTo(12, 13) })
  l.labra(cuerpo, (c) => { c.moveTo(56, 0); c.bezierCurveTo(40, -24, -10, -22, -50, -3); c.lineTo(-50, 3); c.bezierCurveTo(-10, 22, 40, 24, 56, 0) })
  l.labra({ alto: cuerpo.alto * .4, linea: 2.4 }, (c) => { c.moveTo(34, -13); c.quadraticCurveTo(26, 0, 34, 13) })
  l.labra(mota, circulo(3, 43, -4)); for (const [x, y] of [[18, -7], [6, 4], [-4, -6], [-16, 3], [-26, -4], [20, 6]]) l.labra(mota, circulo(2.6, x, y))
}

export function estrella(l: Labrador, labor: Labor, r: number, puntas = 8) {
  l.labra(labor, (c) => { for (let i = 0; i < puntas * 2; i++) { const a = (i * Math.PI) / puntas - Math.PI / 2, q = i % 2 ? r * .36 : i % 4 ? r * .7 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q) } c.closePath() })
}

/** Abanico de encaje de bolillos: varillas, calado y piquitos. Mide `r` de alto y mira hacia abajo. */
export function abanico(l: Labrador, hilo: Labor, r: number) {
  const fino = Math.max(1.6, r * .055), arco = (q: number): Trazo => (c) => { for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q) } }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI; l.labra({ ...hilo, linea: fino }, (c) => { c.moveTo(Math.cos(a) * r * .2, Math.sin(a) * r * .2); c.lineTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9) }) }
  for (const q of [.2, .5]) l.labra({ ...hilo, linea: fino }, arco(r * q))
  l.labra({ ...hilo, linea: fino * 2 }, arco(r * .84))
  for (let i = 1; i < 9; i++) { const a = (i / 9) * Math.PI; l.labra({ ...hilo, linea: fino * .8 }, circulo(r * .07, Math.cos(a) * r, Math.sin(a) * r)) }
}

/** Rueda de molino con sus estrías, como las del Molino del Medio. */
export function molino(l: Labrador, piedra: Labor, r: number) {
  l.labra(piedra, circulo(r)); l.labra({ alto: piedra.alto * .2, linea: r * .05 }, circulo(r * .9)); l.labra({ alto: -.5 }, circulo(r * .17)); l.labra({ alto: piedra.alto, linea: r * .05 }, circulo(r * .24))
  for (let i = 0; i < 8; i++) l.en(0, 0, i * .7854, 1, () => { for (let j = 0; j < 3; j++) l.labra({ alto: -.1, linea: r * .035 }, (c) => { c.moveTo(j * r * .12, -r * (.3 + j * .08)); c.lineTo(j * r * .12, -r * (.84 - j * .07)) }) })
}

/** Racimo con su hoja. */
export function racimo(l: Labrador, uva: Labor, hojas: Labor) {
  l.labra({ ...hojas, linea: 4 }, (c) => { c.moveTo(0, -30); c.quadraticCurveTo(0, -46, 8, -52) })
  for (const s of [-1, 1]) l.en(0, -32, s * 1.2, 1, () => hoja(l, hojas, 34, 20))
  for (let f = 0; f < 5; f++) for (let i = 0; i < 5 - f; i++) l.labra(uva, circulo(8.5, (i - (4 - f) / 2) * 15, -22 + f * 14))
}

/** Herradura con sus clavos. */
export function herradura(l: Labrador, hierro: Labor, clavo: Labor) {
  l.labra({ ...hierro, linea: 20 }, (c) => c.arc(0, -4, 34, 2.2, 7.22))
  for (let i = 0; i < 6; i++) { const a = 2.75 + i * .78; l.labra(clavo, circulo(3.4, Math.cos(a) * 34, -4 + Math.sin(a) * 34)) }
}

/** Ramita de hojas finas, como el romero, con flores pequeñas. */
export function romero(l: Labrador, hojas: Labor, petalo: Labor) {
  l.labra({ ...hojas, linea: 3.6 }, (c) => { c.moveTo(0, 0); c.quadraticCurveTo(-8, -50, 2, -108) })
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) l.en(-4 * Math.sin(i * .35), -8 - i * 11.5, s * .8, 1, () => l.labra(hojas, gota(26 - i * 1.4, 4.5)))
  for (const [x, y] of [[-9, -72], [8, -86], [-5, -98], [3, -110]]) for (let i = 0; i < 4; i++) l.labra(petalo, circulo(3.3, x + Math.cos(i * 1.57) * 3.6, y + Math.sin(i * 1.57) * 3.6))
}
/** Cantueso: espiga con dos penachos. */
export function cantueso(l: Labrador, verde: Labor, espiga: Labor, penacho: Labor) {
  l.labra({ ...verde, linea: 3.6 }, (c) => { c.moveTo(0, 0); c.lineTo(0, -62) }); for (const s of [-1, 1]) l.en(0, -8, s * .5, 1, () => l.labra(verde, gota(44, 5)))
  for (const s of [-.45, 0, .45]) l.en(0, -92, s, 1, () => l.labra(penacho, gota(30, 9)))
  for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) l.labra(espiga, circulo(5.4, j * 7.5, -62 - i * 9))
}
/** Mortero con su mano. */
export function mortero(l: Labrador, loza: Labor, mano: Labor) {
  l.labra({ ...mano, linea: 10 }, (c) => { c.moveTo(6, -18); c.lineTo(34, -62) }); l.labra(mano, circulo(9, 35, -64))
  l.labra(loza, (c) => { c.moveTo(-40, -20); c.bezierCurveTo(-36, 22, -24, 30, -16, 34); c.lineTo(-24, 46); c.lineTo(24, 46); c.lineTo(16, 34); c.bezierCurveTo(24, 30, 36, 22, 40, -20); c.closePath() })
  l.labra({ ...loza, alto: Math.min(1, loza.alto * 1.3), linea: 7 }, (c) => { c.moveTo(-43, -20); c.lineTo(43, -20) }); l.labra({ alto: loza.alto * .3, linea: 2.6 }, (c) => { c.moveTo(-30, 2); c.quadraticCurveTo(0, 14, 30, 2) })
}
/** Castaña con su punta y la base más clara. */
export function castana(l: Labrador, piel: Labor, base: Labor) {
  l.labra(piel, (c) => { c.moveTo(0, -44); c.bezierCurveTo(8, -34, 44, -26, 42, 8); c.bezierCurveTo(40, 30, 18, 34, 0, 34); c.bezierCurveTo(-18, 34, -40, 30, -42, 8); c.bezierCurveTo(-44, -26, -8, -34, 0, -44) })
  l.labra(base, (c) => { c.moveTo(-38, 18); c.quadraticCurveTo(0, 4, 38, 18); c.quadraticCurveTo(28, 34, 0, 34); c.quadraticCurveTo(-28, 34, -38, 18) })
  for (const s of [-1, 0, 1]) l.labra({ alto: piel.alto * .5, linea: 2.6 }, (c) => { c.moveTo(s * 3, -32); c.quadraticCurveTo(s * 20, -16, s * 20, 4) })
}
/** La perrita de las pirritas: un podenco de perfil, con las orejas y el rabo en alto. */
export function perrita(l: Labrador, pelo: Labor, raya: Labor) {
  l.labra(pelo, (c) => {
    c.moveTo(-54, -14); c.quadraticCurveTo(-46, -24, -34, -27); c.lineTo(-33, -50); c.quadraticCurveTo(-22, -44, -19, -30); c.quadraticCurveTo(-12, -14, 4, -12)
    c.quadraticCurveTo(22, -12, 32, -10); c.quadraticCurveTo(44, -22, 38, -38); c.quadraticCurveTo(34, -46, 26, -40); c.quadraticCurveTo(36, -54, 47, -42); c.quadraticCurveTo(56, -24, 42, -4)
    c.quadraticCurveTo(46, 10, 38, 18); c.quadraticCurveTo(44, 30, 42, 46); c.lineTo(31, 46); c.quadraticCurveTo(32, 30, 22, 18); c.quadraticCurveTo(6, 16, -8, 20); c.lineTo(-11, 46); c.lineTo(-22, 46); c.quadraticCurveTo(-21, 24, -26, 12)
    c.quadraticCurveTo(-32, 2, -31, -6); c.quadraticCurveTo(-44, -2, -54, -8); c.closePath()
  })
  l.labra({ ...raya, linea: 3 }, (c) => { c.moveTo(20, 14); c.quadraticCurveTo(20, 2, 32, -2); c.moveTo(-10, 16); c.quadraticCurveTo(-14, 6, -12, -2) })
  l.labra({ ...raya, linea: 5 }, (c) => { c.moveTo(-31, -7); c.quadraticCurveTo(-22, -12, -17, -24) }); l.labra(raya, circulo(2.8, -38, -18))
}
/** Cesta de asa con fruta. */
export function cesta(l: Labrador, mimbre: Labor, frutas: readonly Labor[]) {
  l.labra({ ...mimbre, linea: 7 }, (c) => c.arc(0, -6, 40, Math.PI, 0))
  for (let i = 0; i < 9; i++) l.labra(frutas[i % frutas.length], circulo(11, (i < 5 ? i - 2 : i - 6.5) * 17, i < 5 ? -8 : -22))
  l.labra(mimbre, (c) => { c.moveTo(-50, -4); c.lineTo(50, -4); c.quadraticCurveTo(44, 36, 32, 42); c.lineTo(-32, 42); c.quadraticCurveTo(-44, 36, -50, -4) })
  for (const y of [8, 20, 32]) l.labra({ alto: mimbre.alto * .2, linea: 3 }, (c) => { c.moveTo(-46 + y * .3, y); c.lineTo(46 - y * .3, y) })
  for (let i = -3; i < 4; i++) l.labra({ alto: mimbre.alto * .3, linea: 2.4 }, (c) => { c.moveTo(i * 13, -2); c.lineTo(i * 10, 40) })
}
