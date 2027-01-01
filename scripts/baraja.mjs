// Fotografía los palos y las figuras de la baraja: `npm run baraja`. Antes hay que modelarlos con `scripts/modelos/baraja.py` y `jugadores.py`.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { launch } from './browser.mjs'

const OUT = process.env.SALIDA ?? 'src/ui/baraja', PALOS = ['oros', 'copas', 'espadas', 'bastos']
const serie = (figuras, s = '', alto = 620) => [['oro' + s, 260], ['copa' + s, 330], ['espada' + s, 620], ['basto-v' + s, 620], ['basto-r' + s, 400], ['basto-o' + s, 400], ['as-oros' + s, 460], ...PALOS.flatMap((p) => figuras.map((f) => [`${f}:${p}`, alto]))]
// La baraja de siempre y la de la Sierra, que lleva una «s» en los palos y sus propias figuras.
const FOTOS = [...serie(['sota', 'caballo', 'rey']), ...serie(['mozo', 'jinete', 'patriarca'], '-s', 680)]
mkdirSync(OUT, { recursive: true })
const server = await createServer({ server: { port: 4311 }, logLevel: 'error' })
await server.listen()
const browser = await launch(), medidas = {}, cola = process.argv.length > 2 ? FOTOS.filter(([q]) => process.argv.includes(q)) : [...FOTOS]
await Promise.all([1, 2, 3].map(async () => {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto(`${server.resolvedUrls.local[0]}scripts/baraja.html`)
  await page.waitForFunction(() => window.lista, null, { timeout: 60000 })
  for (let f; (f = cola.shift());) {
    const { url, w, h } = await page.evaluate(([q, a]) => window.foto(q, a), f), nombre = f[0].replace(':', '-')
    writeFileSync(`${OUT}/${nombre}.webp`, Buffer.from(url.split(',')[1], 'base64')); medidas[nombre] = +(w / h).toFixed(3)
  }
}))
console.log(JSON.stringify(medidas))
await browser.close()
await server.close()
