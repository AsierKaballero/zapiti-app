// Fotografía a los personajes en 3D para las lecciones, el inicio y la consulta: `npm run retratos`.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { launch } from './browser.mjs'

const OUT = 'src/ui/retratos'
// Sin nombres, todos; `npm run retratos -- ines` rehace solo los que se digan.
const IDS = process.argv.length > 2 ? process.argv.slice(2) : ['amparo', 'julian', 'ines', 'tome', 'vitoria', 'eusebio', 'ovidio', 'candela', 'fermin', 'remedios', 'evaristo', 'saturnina', 'bernabe', 'nico', 'casilda', 'zacarias']
const GESTOS = [null, 'cejas', 'guino', 'lengua', 'beso', 'pulgar', 'indice', 'menique', 'ojos']
mkdirSync(OUT, { recursive: true })
const server = await createServer({ server: { port: 4310 }, logLevel: 'error' })
await server.listen()
const browser = await launch()
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e.message))
await page.goto('http://localhost:4310/scripts/retratos.html')
await page.waitForFunction(() => 'retrato' in window, null, { timeout: 60000 })
for (const id of IDS) for (const g of GESTOS) {
  const url = await page.evaluate(([a, b]) => window.retrato(a, b), [id, g])
  writeFileSync(`${OUT}/${id}-${g ?? 'neutro'}.webp`, Buffer.from(url.split(',')[1], 'base64'))
}
await browser.close()
await server.close()
