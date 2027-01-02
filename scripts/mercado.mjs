// Fotografía la plaza en día de mercado y cada puesto con su género: `npm run mercado`. Con nombres detrás, solo esas fotos.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { launch } from './browser.mjs'

const OUT = 'src/ui/mercado', IDS = process.argv.length > 2 ? process.argv.slice(2) : ['plaza', 'sombreros', 'ropa', 'forja', 'marcos', 'mesa', 'percha']
mkdirSync(OUT, { recursive: true })
const server = await createServer({ server: { port: 4314 }, logLevel: 'error' })
await server.listen()
const browser = await launch()
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e.message))
await page.goto('http://localhost:4314/scripts/mercado.html')
await page.waitForFunction(() => 'fotos' in window, null, { timeout: 60000 })
const fotos = await page.evaluate((ids) => window.fotos(ids, 800, 480, 0.82), IDS)
for (const [id, url] of Object.entries(fotos)) { const webp = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(`${OUT}/${id}.webp`, webp); console.log(id, webp.length) }
await browser.close()
await server.close()
process.exit(0)
