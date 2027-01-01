/**
 * Labra tela, cuero, cartón o metal: los dibujos se trazan sobre un mapa de alturas y una luz rasante los levanta
 * o los hunde. Es la misma imagen en la mesa en 3D, en la plana y en la pantalla de premios.
 */
export type Lienzo = CanvasRenderingContext2D
export type Trazo = (c: Lienzo) => void

/** Cómo se hace un dibujo. */
export interface Labor {
  /** De -1 (hundido) a 1 (levantado). */
  alto: number
  /** Hilo, tinta o esmalte; sin color, es el propio material. */
  color?: string
  /** Opacidad del color. */
  tinte?: number
  /** Grosor si se traza la línea; sin él, se rellena. */
  linea?: number
}

export interface Labrador {
  readonly W: number
  readonly H: number
  /** Traza o rellena un dibujo con una labor. */
  labra(labor: Labor, traza: Trazo): void
  /** Hace lo que sea con el origen movido, girado y a escala. */
  en(x: number, y: number, giro: number, escala: number, hace: () => void): void
  /** Repite algo a lo largo del borde, a `margen` del canto: `x` corre por el borde, `y` mira hacia dentro. */
  recorre(margen: number, radio: number, paso: number, hace: (i: number, paso: number) => void): void
}

interface Material {
  ancho: number
  alto: number
  /** Unidades de dibujo que mide el ancho: los diseños no dependen del tamaño en puntos. */
  unidades: number
  color: string
  /** Color del borde, más oscuro. */
  borde: string
  /** Trama del material: cuánto se nota. */
  trama: number
  /** Fuerza de la luz sobre el relieve. */
  luz: number
  /** Hilo brillante: los colores bordados llevan puntadas. */
  hilo?: boolean
}

const nuevo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

/** Suaviza el mapa de alturas para que los cantos sean redondos. */
function suaviza(a: Float32Array, w: number, h: number, r: number) {
  if (r < 1) return
  const b = new Float32Array(a.length), n = 2 * r + 1
  const pasa = (de: Float32Array, a2: Float32Array, lineas: number, largo: number, salto: number, paso: number) => {
    for (let l = 0; l < lineas; l++) {
      const o = l * salto, en = (i: number) => de[o + Math.min(largo - 1, Math.max(0, i)) * paso]
      let s = 0
      for (let i = -r; i <= r; i++) s += en(i)
      for (let i = 0; i < largo; i++) { a2[o + i * paso] = s / n; s += en(i + r + 1) - en(i - r) }
    }
  }
  pasa(a, b, h, w, w, 1); pasa(b, a, w, h, 1, w)
}

export function labrado({ ancho: w, alto: h, unidades, color, borde, trama, luz, hilo = false }: Material, dibuja: (l: Labrador) => void): HTMLCanvasElement {
  const k = w / unidades, W = unidades, H = h / k
  const alturas = nuevo(w, h), colores = nuevo(w, h), a = alturas.getContext('2d', { willReadFrequently: true })!, c = colores.getContext('2d', { willReadFrequently: true })!
  a.fillStyle = '#808080'; a.fillRect(0, 0, w, h)
  for (const x of [a, c]) { x.scale(k, k); x.lineCap = x.lineJoin = 'round' }
  const ambos = (f: (x: Lienzo) => void) => { f(a); f(c) }
  const l: Labrador = {
    W, H,
    labra({ alto, color: tinta, tinte = 1, linea }, traza) {
      const g = Math.round(128 + 127 * alto)
      const pasa = (x: Lienzo, estilo: string, opaco: number) => { x.globalAlpha = opaco; x.beginPath(); traza(x); if (linea) { x.strokeStyle = estilo; x.lineWidth = linea; x.stroke() } else { x.fillStyle = estilo; x.fill() } x.globalAlpha = 1 }
      pasa(a, `rgb(${g},${g},${g})`, 1)
      if (tinta) pasa(c, tinta, tinte)
    },
    en(x, y, giro, escala, hace) { ambos((q) => { q.save(); q.translate(x, y); q.rotate(giro); q.scale(escala, escala) }); hace(); ambos((q) => q.restore()) },
    recorre(m, r, paso, hace) {
      const lx = W - 2 * m - 2 * r, ly = H - 2 * m - 2 * r, arco = (Math.PI / 2) * r, total = 2 * (lx + ly) + 4 * arco, n = Math.max(4, Math.round(total / paso / 4) * 4), p = total / n
      // Cuatro lados con su esquina, en el sentido del reloj desde arriba a la izquierda.
      const lados = [[m + r, m, 0, lx], [W - m, m + r, Math.PI / 2, ly], [W - m - r, H - m, Math.PI, lx], [m, H - m - r, -Math.PI / 2, ly]] as const
      for (let i = 0; i < n; i++) {
        let s = (i + .5) * p
        for (const [x0, y0, g, largo] of lados) {
          if (s <= largo) { l.en(x0 + Math.cos(g) * s, y0 + Math.sin(g) * s, g, 1, () => hace(i, p)); break }
          s -= largo
          if (s <= arco) { const t = s / r, fx = x0 + Math.cos(g) * largo, fy = y0 + Math.sin(g) * largo, cx = fx - Math.sin(g) * r, cy = fy + Math.cos(g) * r; l.en(cx + Math.sin(g + t) * r, cy - Math.cos(g + t) * r, g + t, 1, () => hace(i, p)); break }
          s -= arco
        }
      }
    },
  }
  dibuja(l)

  const ha = a.getImageData(0, 0, w, h).data, cd = c.getImageData(0, 0, w, h).data, z = new Float32Array(w * h)
  for (let i = 0; i < z.length; i++) z[i] = (ha[i * 4] - 128) / 127
  suaviza(z, w, h, Math.round(1.3 * k)); suaviza(z, w, h, Math.round(.9 * k))
  const sale = nuevo(w, h), s = sale.getContext('2d')!, g = s.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) * .56)
  g.addColorStop(0, color); g.addColorStop(.62, color); g.addColorStop(1, borde); s.fillStyle = g; s.fillRect(0, 0, w, h)
  const img = s.getImageData(0, 0, w, h), d = img.data, fino = Math.max(1, k)
  let azar = 7
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const q = i * 4, t = cd[q + 3] / 255
    // La luz viene de arriba a la izquierda.
    const dx = z[i + (x < w - 1 ? 1 : 0)] - z[i - (x ? 1 : 0)], dy = z[i + (y < h - 1 ? w : 0)] - z[i - (y ? w : 0)]
    azar = (azar * 16807) % 2147483647
    const tejido = trama * (((azar / 2147483647) - .5) * .9 + .5 * Math.sin(x / fino * 1.9) * Math.sin(y / fino * 1.9))
    const puntada = hilo && t ? .09 * t * Math.sin((x + y * .6) / fino * 1.5) : 0
    const brillo = 1 + Math.max(-.62, Math.min(.75, -(dx + dy) * luz * k)) + z[i] * .1 + tejido + puntada
    for (let e = 0; e < 3; e++) d[q + e] = (d[q + e] * (1 - t) + cd[q + e] * t) * brillo
  }
  s.putImageData(img, 0, 0)
  return sale
}

const hechos = new Map<string, string>()
/** La imagen como dirección, para el navegador. Cada una se hace una sola vez. */
export function direccion(clave: string, hace: () => HTMLCanvasElement, tipo = 'image/png'): string {
  let u = hechos.get(clave)
  if (!u) { u = hace().toDataURL(tipo, .9); hechos.set(clave, u) }
  return u
}
