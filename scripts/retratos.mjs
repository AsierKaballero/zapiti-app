// Fotografía a los personajes en 3D para las lecciones, el inicio y la consulta: `npm run retratos`.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { launch } from './browser.mjs'

const OUT = 'src/ui/retratos'
// `npm run retratos -- atuendos` rehace las muestras de los atuendos en un maniquí; con nombres detrás, solo esas.
const ATUENDOS = process.argv[2] === 'atuendos' ? readdirSync('src/escena/modelos').flatMap((f) => f.match(/^atuendo-(\w+)\.bin$/)?.[1] ?? []).filter((id) => process.argv.length < 4 || process.argv.includes(id, 3)) : []
// `npm run retratos -- prendas` rehace las de las prendas sueltas; con nombres detrás, como `hat-boina`, solo esas. Los sombreros de los atuendos salen de sus modelos.
const CON_SOMBRERO = ['vareador', 'fiesta', 'vendimia', 'pastor', 'agricultor', 'panadero', 'alcalde', 'ganster', 'aceite', 'jamon']
const PRENDAS = process.argv[2] === 'prendas' ? [...readdirSync('src/escena/modelos').flatMap((f) => f.match(/^prenda-(\w+-\w+)\.bin$/)?.[1] ?? []).filter((id) => !/^trousers-lis/.test(id)), ...CON_SOMBRERO.map((id) => `hat-${id}`)].filter((id) => process.argv.length < 4 || process.argv.includes(id, 3)) : []
// Sin nombres, todos; `npm run retratos -- ines` rehace solo los que se digan.
const RASGOS = process.argv[2] === 'rasgos'
const IDS = ATUENDOS.length || PRENDAS.length || RASGOS ? [] : process.argv.length > 2 ? process.argv.slice(2) : readdirSync('src/escena/modelos').flatMap((f) => f.match(/^jugador-(\w+)\.bin$/)?.[1] ?? []).filter((id) => id !== 'propio')
const GESTOS = [null, 'cejas', 'guino', 'lengua', 'beso', 'pulgar', 'indice', 'menique', 'ojos']
mkdirSync(OUT, { recursive: true })
const server = await createServer({ server: { port: 4310 }, logLevel: 'error' })
await server.listen()
const browser = await launch()
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e.message))
await page.goto('http://localhost:4310/scripts/retratos.html')
await page.waitForFunction(() => 'retrato' in window, null, { timeout: 60000 })
// `npm run retratos -- rasgos` rehace la tira de muestras de cada rasgo y la foto del personaje propio sin tocar.
if (RASGOS) {
  mkdirSync('src/ui/rasgos', { recursive: true })
  const guarda = (file, url) => writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'))
  const tiras = await page.evaluate(() => window.tiras())
  for (const [kind, { url }] of Object.entries(tiras)) guarda(`src/ui/rasgos/${kind}.webp`, url)
  writeFileSync('src/ui/rasgos/tiras.json', `{\n${Object.entries(tiras).map(([kind, { ids }]) => `  ${JSON.stringify(kind)}: ${JSON.stringify(ids)}`).join(',\n')}\n}\n`)
  guarda(`${OUT}/propio-neutro.webp`, await page.evaluate(() => window.retrato('propio', null, null, window.rasgos.START)))
}
for (const id of IDS) for (const g of GESTOS) {
  const url = await page.evaluate(([a, b]) => window.retrato(a, b), [id, g])
  writeFileSync(`${OUT}/${id}-${g ?? 'neutro'}.webp`, Buffer.from(url.split(',')[1], 'base64'))
}
for (const id of ATUENDOS) { mkdirSync('src/ui/atuendos', { recursive: true }); writeFileSync(`src/ui/atuendos/${id}.webp`, Buffer.from((await page.evaluate((a) => window.maniqui(a), id)).split(',')[1], 'base64')) }
for (const p of PRENDAS) { mkdirSync('src/ui/prendas', { recursive: true }); writeFileSync(`src/ui/prendas/${p}.webp`, Buffer.from((await page.evaluate((a) => window.prenda(...a), p.split('-'))).split(',')[1], 'base64')) }
await browser.close()
await server.close()
