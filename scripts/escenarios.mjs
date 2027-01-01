// Fotografía las variantes de cada escenario para elegirlas en Inicio: `npm run build && npm run escenarios`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { preview } from 'vite'
import { launch } from './browser.mjs'
import { photograph } from './foto.mjs'

const OUT = 'src/ui/escenarios'
// Con `npm run escenarios -- bar olivar-flor` se rehacen solo esas.
const chosen = process.argv.slice(2)
const rows = readFileSync('src/content/places.ts', 'utf8').match(/const PLACES = {([^}]*)}/)[1]
const variants = [...rows.matchAll(/'([a-z-]+)'/g)].map((m) => m[1]).filter((v) => !chosen.length || chosen.includes(v))
mkdirSync(OUT, { recursive: true })
const server = await preview({ preview: { port: 4313, strictPort: false }, logLevel: 'error' })
const url = server.resolvedUrls.local[0]
const browser = await launch()
const work = async () => {
  for (let place = variants.shift(); place; place = variants.shift()) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-ES', serviceWorkers: 'block', reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(url)
    await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
    await page.waitForFunction(() => localStorage.getItem('zapiti.v1.game'))
    // La partida guardada dice dónde se juega: se cambia en una página que no la vuelva a guardar.
    const game = await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.game')))
    await context.addInitScript((g) => localStorage.setItem('zapiti.v1.game', g), JSON.stringify({ ...game, place }))
    await page.reload()
    await page.waitForSelector('.table.lista', { timeout: 120000 })
    const webp = await photograph(page, { x: 224, y: 0, width: 832, height: 468 }, { width: 480, height: 270, quality: .78 })
    writeFileSync(`${OUT}/${place}.webp`, webp)
    console.log(place, webp.length)
    await context.close()
  }
}
await Promise.all([work(), work(), work()])
await browser.close()
await server.close()
process.exit(0)
