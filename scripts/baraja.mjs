// Fotografía los palos y las figuras de la baraja: `npm run baraja`. Antes hay que modelarlos con `scripts/modelos/baraja.py` y `jugadores.py`.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { launch } from './browser.mjs'

const OUT = 'src/ui/baraja', PALOS = ['oros', 'copas', 'espadas', 'bastos']
const FOTOS = [['oro', 260], ['copa', 330], ['espada', 620], ['basto-v', 620], ['basto-r', 400], ['basto-o', 400], ['as-oros', 460], ...PALOS.flatMap((p) => [[`sota:${p}`, 620], [`caballo:${p}`, 620], [`rey:${p}`, 620]])]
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
