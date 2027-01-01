// Fotografía los recuerdos de los vecinos: `npm run recuerdos`, o `npm run recuerdos -- nico` para uno. Antes hay que modelarlos con `scripts/modelos/recuerdos.py`.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { launch } from './browser.mjs'

const OUT = 'src/ui/recuerdos', chosen = process.argv.slice(2)
const ids = readdirSync('.modelos-baraja').flatMap((f) => f.match(/^baraja-recuerdo-(\w+)\.bin$/)?.[1] ?? []).filter((id) => !chosen.length || chosen.includes(id))
mkdirSync(OUT, { recursive: true })
const server = await createServer({ server: { port: 4313 }, logLevel: 'error' })
await server.listen()
const browser = await launch(), page = await browser.newPage()
page.on('pageerror', (e) => console.error(e.message))
await page.goto(`${server.resolvedUrls.local[0]}scripts/baraja.html`)
await page.waitForFunction(() => window.lista, null, { timeout: 60000 })
for (const id of ids) {
  const { url } = await page.evaluate((q) => window.foto(q, 300), `recuerdo-${id}`)
  writeFileSync(`${OUT}/${id}.webp`, Buffer.from(url.split(',')[1], 'base64'))
}
await browser.close()
await server.close()
