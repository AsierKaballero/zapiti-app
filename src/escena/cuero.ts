import type * as T from 'three'
import { lienzo, type Lienzo } from './taller'

/** Dibujo repujado del tapete de cuero: cenefa, pespunte, ramas de encina en las esquinas y una bellota en el centro. `proporcion`: ancho entre fondo. */
export function repujado(proporcion: number): T.CanvasTexture {
  const H = 1400, W = Math.round(H * proporcion)
  return lienzo(W, H, (x) => {
    // Cada trazo se hunde: una sombra y, al lado, el canto que coge la luz.
    const graba = (ancho: number, traza: (c: Lienzo) => void) => {
      for (const [d, color] of [[2.5, 'rgba(255,214,160,.34)'], [0, 'rgba(48,20,6,.58)']] as const) { x.save(); x.translate(d, d); x.strokeStyle = color; x.lineWidth = ancho; x.lineCap = x.lineJoin = 'round'; x.beginPath(); traza(x); x.stroke(); x.restore() }
    }
    const marco = (m: number, r: number) => (c: Lienzo) => c.roundRect(m, m, W - 2 * m, H - 2 * m, r)
    x.setLineDash([16, 11]); x.strokeStyle = 'rgba(246,222,176,.85)'; x.lineWidth = 4; x.beginPath(); x.roundRect(20, 20, W - 40, H - 40, 92); x.stroke(); x.setLineDash([])
    graba(6, marco(44, 76)); graba(4, marco(104, 42))
    // Cenefa de ondas entre las dos líneas.
    const onda = (largo: number, pinta: (c: Lienzo, a: number, b: number) => void) => { const n = Math.round(largo / 62), paso = largo / n; for (let i = 0; i < n; i++) graba(4, (c) => pinta(c, i * paso, (i + 1) * paso)) }
    for (const y of [74, H - 74]) onda(W - 260, (c, a, b) => { c.moveTo(130 + a, y + 16); c.quadraticCurveTo(130 + (a + b) / 2, y - 34, 130 + b, y + 16) })
    for (const q of [74, W - 74]) onda(H - 260, (c, a, b) => { c.moveTo(q + 16, 130 + a); c.quadraticCurveTo(q - 34, 130 + (a + b) / 2, q + 16, 130 + b) })
    const hoja = (c: Lienzo, l: number) => { c.moveTo(0, 0); for (const s of [1, -1]) { c.moveTo(0, 0); for (let i = 0; i < 3; i++) c.quadraticCurveTo(l * (i + .5) / 3, s * l * .36, l * (i + 1) / 3, s * l * (i < 2 ? .14 : 0)) } c.moveTo(0, 0); c.lineTo(l * .8, 0) }
    const ramo = (px: number, py: number, giro: number, s: number) => { for (const a of [-.75, 0, .75]) { x.save(); x.translate(px, py); x.rotate(giro + a); graba(5, (c) => hoja(c, (a ? 96 : 128) * s)); x.restore() } }
    for (const [px, py, g] of [[136, 136, .785], [W - 136, 136, 2.356], [136, H - 136, -.785], [W - 136, H - 136, -2.356]]) ramo(px, py, g, 1)
    x.save(); x.translate(W / 2, H / 2)
    graba(5, (c) => c.ellipse(0, 0, 176, 176, 0, 0, 7)); graba(3, (c) => c.ellipse(0, 0, 158, 158, 0, 0, 7))
    graba(7, (c) => { c.moveTo(-46, -22); c.bezierCurveTo(-50, 50, -18, 78, 0, 96); c.bezierCurveTo(18, 78, 50, 50, 46, -22); c.moveTo(-58, -22); c.bezierCurveTo(-52, -76, 52, -76, 58, -22); c.closePath(); c.moveTo(0, -64); c.quadraticCurveTo(2, -88, 16, -100) })
    for (let i = -2; i < 3; i++) graba(3, (c) => { c.moveTo(i * 20 - 8, -28); c.lineTo(i * 15 + 8, -56) })
    x.restore(); ramo(W / 2 + 26, H / 2 - 58, -.15, .8); ramo(W / 2 - 26, H / 2 - 58, Math.PI + .15, .8)
  })
}
