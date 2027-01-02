// Saca una muestra de lo que guarda la app compilada, jugando de verdad con ella: `npm run build && npm run guardado -- 2027-01-15-companeros`.
// Las muestras (`src/storage/muestras`) comprueban que cada versión nueva lee lo guardado por las anteriores. No se rehacen ni se borran.
import { existsSync, writeFileSync } from 'node:fs'
import { preview } from 'vite'
import { launch } from './browser.mjs'

const [name, root = '.'] = process.argv.slice(2)
const file = `src/storage/muestras/${name}.json`
if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(name ?? '') || existsSync(file)) { console.error('Hace falta un nombre nuevo, como 2027-01-15-companeros'); process.exit(1) }

const server = await preview({ root, configFile: false, base: './', preview: { port: 4300, strictPort: false }, logLevel: 'error' })
const url = server.resolvedUrls.local[0]
const browser = await launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', serviceWorkers: 'block' })
const page = await context.newPage()
page.setDefaultTimeout(10000)
const read = (key) => page.evaluate((k) => JSON.parse(localStorage.getItem(`zapiti.v1.${k}`)), key)
const put = (key, value) => page.evaluate(([k, v]) => localStorage.setItem(`zapiti.v1.${k}`, JSON.stringify(v)), [key, value])
/** Recargar antes de ir hace que la app lea lo que se acaba de poner. */
const open = async (path) => { await page.reload(); await page.goto(`${url}#/${path}`) }
/** Juega lo primero que se pueda hasta que se cumpla `done`. */
async function play(done) {
  for (const end = Date.now() + 25000; !(await done());) {
    if (Date.now() > end) throw new Error(`${name}: la partida no llega a donde debía`)
    for (const s of ['.hand-end button', '.controls button.act.gold', '.mine > .hand button:enabled']) {
      const b = await page.$(s)
      if (b) { await b.click({ timeout: 400 }).catch(() => {}); break }
    }
    await page.waitForTimeout(50)
  }
}

await page.goto(url)
await put('settings', { name: 'Pilar', pace: 0.3, table3d: false })

// Un personaje creado desde cero, donde se pueda.
await open('perfil')
await page.getByRole('button', { name: 'Elige tu personaje' }).click({ timeout: 2000 }).catch(() => {})
const create = page.getByRole('button', { name: 'Crear mi personaje' })
if (await create.isVisible()) {
  await create.click()
  await page.getByRole('group', { name: 'Forma de la cara' }).getByRole('button', { name: 'Redonda' }).click()
  await page.getByRole('tab', { name: 'Pelo' }).click()
  await page.getByRole('group', { name: 'Peinado' }).getByRole('button', { name: 'Dos trenzas' }).click()
  await page.waitForFunction(() => localStorage.getItem('zapiti.v1.portrait')?.includes('trenzas'), null, { timeout: 30000 })
}

// Una lección entera.
await open('aprender')
await page.goto(url + (await page.locator('.lessons a').first().getAttribute('href')))
for (let i = 0; i < 40 && !(await page.$('.lesson-end')); i++) {
  for (const b of await page.$$('.options button, .card-options button')) if (await b.isEnabled()) await b.click()
  await page.click('.step-foot .btn')
}

// Una partida física terminada y otra a medias.
for (const points of [30, 9]) {
  await open('anotador')
  await page.getByLabel('Primera pareja').fill('Peña Ñu')
  await page.getByLabel('Pareja rival').fill('Los de Acebo')
  await page.getByLabel('Torneo (opcional)').fill('San Blas')
  await page.getByRole('button', { name: 'A una chica' }).click()
  await page.getByRole('button', { name: 'Empezar a anotar' }).click()
  await page.getByLabel('Sumar 3 a Los de Acebo').click()
  await page.getByLabel(`Sumar ${points} a Peña Ñu`).click()
  if (points === 30) { await page.getByRole('button', { name: 'Guardar partida' }).click(); await page.waitForSelector('.result-card') }
}

// Una partida hasta el final: empieza 29-28, para que la decida una mano.
await open('')
await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
await page.waitForFunction(() => JSON.parse(localStorage.getItem('zapiti.v1.game'))?.state)
await page.goto(`${url}#/reglas`)
const game = await read('game')
game.state.scores = [29, 28]
game.state.rules.chicasToWin = 1
if (game.log) game.log = game.log.map((h) => ({ ...h, scores: [29, 28] }))
await put('game', game)
await open('mesa')
await play(async () => (await read('game')) === null)

// El reto diario, donde lo haya, a medias.
await open('reto')
if (await page.$('a[href="#/reto/mesa"]')) {
  await open('reto/mesa')
  await play(async () => { const d = await read('daily'); return d?.current?.state.hand.rounds.length > 1 || d?.stars.length > 0 })
}

// La partida guiada, donde la haya, empezada.
await open('guiada')
if (await page.$('a[href="#/guiada/mano"]')) {
  await open('guiada/mano')
  await play(async () => (await read('guide'))?.next > 0)
}

// Otra partida, a medias en la segunda mano: de la gira, donde la haya.
await open('')
if (await page.$('a[href="#/gira"]')) {
  await open('gira')
  await page.locator('.tables button').first().click()
} else {
  await page.getByRole('button', { name: 'Rápida' }).click({ timeout: 500 }).catch(() => {})
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
}
await play(async () => { const s = (await read('game'))?.state; return s?.handNumber >= 2 && s.phase === 'jugar' && s.hand.cards[0].length === 2 })
await page.goto(`${url}#/reglas`)

// Una compra en el mercado, donde lo haya: un emblema, puesto, con lo que pagan las dos primeras divisiones.
await open('mercado')
if (await page.$('.stalls')) {
  const settings = await read('settings')
  await put('settings', { ...settings, testing: false })
  await put('ranking', { ...(await read('ranking')), best: 'bronce-1' })
  await page.reload()
  await open('mercado/forja')
  await page.locator('.goods button', { hasText: 'Trucha' }).first().click()
  await page.getByRole('button', { name: 'Comprar' }).click()
  await page.getByRole('button', { name: 'Ponérmelo' }).click()
  // Y una prenda suelta, donde las haya.
  await open('mercado/sombreros')
  const beret = page.locator('.goods button', { hasText: 'Boina' })
  if (await beret.isVisible()) { await beret.click(); await page.getByRole('button', { name: 'Comprar' }).click(); await page.getByRole('button', { name: 'Ponérmelo' }).click() }
  await page.goto(`${url}#/reglas`)
}

const saved = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('zapiti.v1.')).sort().map((k) => [k.slice('zapiti.v1.'.length), JSON.parse(localStorage.getItem(k))])))
writeFileSync(file, `${JSON.stringify(saved)}\n`)
console.log(file, Object.keys(saved).join(' '))
await browser.close()
await server.close()
process.exit(0)
