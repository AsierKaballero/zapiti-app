// Fotografía el escenario de cada liga para el Cuaderno de la Sierra: `npm run build && npm run cuaderno`.
import { mkdirSync, writeFileSync } from 'node:fs'
import { preview } from 'vite'
import { launch } from './browser.mjs'

const OUT = 'src/ui/cuaderno'
// Con `npm run cuaderno -- oro plata` se rehacen solo esas.
const chosen = process.argv.slice(2)
/** Puntos con los que se entra en cada liga. */
const LEAGUES = { bronce: 850, plata: 950, oro: 1175, diamante: 1400, bellota: 1625, olivo: 1700, castano: 1775, jalama: 1850 }
mkdirSync(OUT, { recursive: true })
const server = await preview({ preview: { port: 4312, strictPort: false }, logLevel: 'error' })
const url = server.resolvedUrls.local[0]
const browser = await launch()
await Promise.all(Object.entries(LEAGUES).filter(([id]) => !chosen.length || chosen.includes(id)).map(async ([league, rating], i) => {
  const context = await browser.newContext({ viewport: { width: 720, height: 900 }, locale: 'es-ES', serviceWorkers: 'block', reducedMotion: 'reduce' })
  const page = await context.newPage()
  await new Promise((ok) => setTimeout(ok, i * 400))
  await page.goto(url)
  await page.evaluate((r) => localStorage.setItem('zapiti.v1.ranking', JSON.stringify({ rating: r, matches: [] })), rating)
  await page.reload()
  const tier = await page.textContent('.by-league small')
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForSelector('.table.lista', { timeout: 90000 })
  await page.addStyleTag({ content: '.table > *:not(canvas) { visibility: hidden !important; } .table *:not(canvas) { visibility: hidden !important; }' })
  await page.waitForTimeout(800)
  const png = await page.screenshot({ clip: { x: 0, y: 60, width: 720, height: 405 } })
  const webp = await page.evaluate(async (b64) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob())
    const c = document.createElement('canvas'); c.width = 720; c.height = 405; c.getContext('2d').drawImage(img, 0, 0)
    return c.toDataURL('image/webp', .8).split(',')[1]
  }, png.toString('base64'))
  writeFileSync(`${OUT}/${league}.webp`, Buffer.from(webp, 'base64'))
  console.log(league, tier)
  await context.close()
}))
await browser.close()
await server.close()
process.exit(0)
