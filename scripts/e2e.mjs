// Recorrido por la app compilada: `npm run build && npm run e2e`.
import { mkdirSync } from 'node:fs'
import { preview } from 'vite'
import { launch } from './browser.mjs'

const SHOTS = 'e2e-shots'
mkdirSync(SHOTS, { recursive: true })
const server = await preview({ preview: { port: 4199, strictPort: false }, logLevel: 'error' })
const url = server.resolvedUrls.local[0]
const browser = await launch()
const errors = []
const check = (ok, what) => { console.log(`${ok ? 'ok ' : 'MAL'} ${what}`); if (!ok) errors.push(what) }

async function open(viewport, name, locale = 'es-ES') {
  const context = await browser.newContext({ viewport, locale, deviceScaleFactor: 1, serviceWorkers: 'block' })
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`) })
  await page.goto(url)
  return page
}
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/${name}.png` })
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('button, a, .felt')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) }))

async function lessons() {
  const page = await open({ width: 390, height: 844 }, 'lecciones')
  await page.goto(`${url}#/aprender`)
  const ids = await page.$$eval('.lessons a', (as) => as.map((a) => a.getAttribute('href')))
  for (const id of ids) {
    await page.goto(url + id)
    for (let i = 0; i < 40 && !(await page.$('.lesson-end')); i++) {
      if (i < 5) await shot(page, `leccion-${id.split('/').pop()}-${i}`)
      if (await overflow(page)) errors.push(`desborda ${id} paso ${i}`)
      for (const b of await page.$$('.options button, .card-options button')) if (await b.isEnabled()) await b.click()
      await page.click('.step-foot .btn')
    }
    if (!(await page.$('.lesson-end'))) errors.push(`no termina ${id}`)
  }
  await page.goto(`${url}#/aprender`)
  check((await page.$$('.lessons .done')).length === ids.length, 'las lecciones se completan y se recuerdan')
  await page.context().close()
}

async function pages() {
  for (const [label, viewport] of [['movil', { width: 390, height: 844 }], ['pequeno', { width: 320, height: 568 }], ['escritorio', { width: 1280, height: 800 }]]) {
    const page = await open(viewport, label)
    for (const path of ['', 'aprender', 'ranking', 'anotador', 'reglas', 'ajustes']) {
      await page.goto(`${url}#/${path}`)
      await page.waitForTimeout(120)
      check(!(await overflow(page)), `${label}: /${path} no desborda`)
      await shot(page, `${label}-${path || 'inicio'}`)
    }
    await page.goto(`${url}#/reglas`)
    for (const t of ['Cartas', 'Señas', 'Arrayar']) { await page.getByRole('tab', { name: t }).click(); await shot(page, `${label}-reglas-${t}`) }
    await page.context().close()
  }
}

/** Los textos cambian de largo con el idioma: ninguna pantalla puede desbordar. */
async function languages() {
  for (const [id, tag, play] of [['en', 'en-GB', 'Sit at the table'], ['pt', 'pt-PT', 'Sentar-se à mesa'], ['fr', 'fr-FR', 'S’asseoir à table']]) {
    const page = await open({ width: 320, height: 640 }, id, tag)
    check((await page.getAttribute('html', 'lang')) === tag, `${id}: se elige solo según el dispositivo`)
    for (const path of ['', 'aprender', 'ranking', 'anotador', 'reglas', 'ajustes']) {
      await page.goto(`${url}#/${path}`)
      await page.waitForTimeout(120)
      check(!(await overflow(page)), `${id}: /${path} no desborda`)
      await shot(page, `${id}-${path || 'inicio'}`)
    }
    await page.goto(url)
    await page.getByRole('button', { name: play }).click()
    await page.waitForTimeout(6500)
    check(!(await overflow(page)), `${id}: la mesa no desborda`)
    await shot(page, `${id}-mesa`)
    await page.goto(`${url}#/ajustes`)
    await page.locator('select').first().selectOption('es')
    check((await page.textContent('h1')) === 'Ajustes', `${id}: se puede cambiar de idioma en Ajustes`)
    await page.context().close()
  }
  for (const [id, play] of [['manegu', 'Sentalsi a mesha'], ['valverdeiru', 'Sentalsi a a mesa'], ['lagarteiru', 'Sentalsi a a mesha']]) {
    const page = await open({ width: 320, height: 640 }, id)
    await page.goto(`${url}#/ajustes`)
    await page.locator('select').first().selectOption(id)
    check(await page.locator('select').first().evaluate((x) => x.getBoundingClientRect().right < innerWidth - 8), `${id}: Ajustes respeta el margen`)
    check(!!(await page.$('.note[lang=es]')), `${id}: avisa de que falta traducción`)
    for (const path of ['ajustes', 'aprender', 'ranking', 'anotador', 'reglas', '']) {
      await page.goto(`${url}#/${path}`)
      await page.waitForTimeout(120)
      check(!(await overflow(page)), `${id}: /${path} no desborda`)
      await shot(page, `${id}-${path || 'inicio'}`)
    }
    await page.getByRole('button', { name: play }).click()
    await page.waitForTimeout(6500)
    check(!(await overflow(page)), `${id}: la mesa no desborda`)
    await shot(page, `${id}-mesa`)
    await page.context().close()
  }
}

async function leagues() {
  const page = await open({ width: 390, height: 844 }, 'ligas')
  check((await page.textContent('.by-league')).includes('Bronce III'), 'se empieza en Bronce III y la mesa sale según la liga')
  // Un ranking guardado antes de las ligas entra en la que le toca.
  await page.evaluate(() => localStorage.setItem('zapiti.v1.ranking', JSON.stringify({ rating: 1660, matches: [1, 2, 3].map((d) => ({ at: `2026-12-0${d}T10:00:00Z`, skill: 'maestro', won: true, chicas: [1, 0], delta: 20, rating: 1660 })) })))
  await page.reload()
  await page.goto(`${url}#/ranking`)
  check((await page.textContent('.standing h2')) === 'Bellota', 'un ranking antiguo entra en su liga')
  await shot(page, 'ligas-bellota')
  await page.goto(url)
  check((await page.textContent('.streak-line')).includes('3 victorias'), 'el inicio enseña la racha')
  await shot(page, 'racha-inicio')
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForSelector('.score')
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.game')).skills.includes('experto')), 'en Bellota ya se sienta un experto')
  await page.context().close()
}

async function scorebook() {
  const page = await open({ width: 390, height: 844 }, 'anotador')
  await page.goto(`${url}#/anotador`)
  await page.getByLabel('Primera pareja').fill('Peña Ñu')
  await page.getByLabel('Pareja rival').fill('Los de Acebo')
  await page.getByLabel('Torneo (opcional)').fill('San Blas')
  await page.getByRole('button', { name: 'A una chica' }).click()
  await page.getByRole('button', { name: 'Empezar a anotar' }).click()
  await page.getByLabel('Sumar 9 a Peña Ñu').click()
  await page.getByLabel('Sumar 3 a Los de Acebo').click()
  await page.getByRole('button', { name: 'Deshacer' }).click()
  await page.getByLabel('Sumar 12 a Los de Acebo').click()
  await page.reload()
  check((await page.textContent('.score-pair')).includes('12'), 'el anotador sobrevive a una recarga')
  await shot(page, 'anotador-directo')
  await page.getByLabel('Sumar 30 a Peña Ñu').click()
  await page.getByRole('button', { name: 'Guardar partida' }).click()
  await page.waitForSelector('.result-card')
  const link = page.url()
  await shot(page, 'anotador-final')
  await page.goto(`${url}#/anotador`)
  await shot(page, 'anotador-torneo')
  check((await page.textContent('table')).includes('Peña Ñu'), 'el torneo tiene clasificación')
  const friend = await open({ width: 390, height: 844 }, 'enlace')
  await friend.goto(link)
  check((await friend.textContent('h1')).includes('Gana Peña Ñu'), 'el enlace compartido se abre en otro dispositivo')
  await friend.context().close()
  await page.context().close()
}

async function game(label, viewport) {
  const page = await open(viewport, `mesa ${label}`)
  await page.evaluate(() => localStorage.setItem('zapiti.v1.settings', JSON.stringify({ pace: 0.65 })))
  await page.reload()
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForTimeout(700)
  await shot(page, `mesa-${label}-0`)
  await page.click('.seat.arriba .face')
  const caption = await page.waitForSelector('.caption strong', { timeout: 15000 }).catch(() => null)
  check(!!caption, `${label}: el compañero hace su seña cuando le miras`)
  await shot(page, `mesa-${label}-sena`)
  check((await page.$$('.seat.watched')).length === 1, `${label}: solo se mira a un jugador`)
  await page.getByRole('button', { name: 'Seña', exact: true }).click().catch(() => {})
  await shot(page, `mesa-${label}-bandeja`)
  await page.locator('.tray button').first().click().catch(() => {})
  const seen = new Set()
  const end = Date.now() + 45000
  let answered = false
  let cried = false
  while (Date.now() < end && !(await page.$('.hand-end h2:has-text("artida")'))) {
    const state = (await page.$('.hand-end')) ? 'fin' : (await page.$('.bubble')) ? 'voz' : (await page.$$('.played')).length === 4 ? 'ronda' : ''
    if (state && !seen.has(state)) { seen.add(state); await shot(page, `mesa-${label}-${state}`) }
    if (!cried && (await page.$('.cry'))) { cried = true; await page.waitForTimeout(250); await shot(page, `mesa-${label}-canto`) }
    if (!answered && (await page.$('.act:has-text("¿Quieres?")'))) { answered = true; await shot(page, `mesa-${label}-respuesta`); check(!(await overflow(page)), `${label}: caben los botones de respuesta`) }
    for (const s of ['.hand-end button', '.controls .act.gold', '.mine > .hand button:enabled']) {
      const b = await page.$(s)
      if (b) { await b.click({ timeout: 400 }).catch(() => {}); break }
    }
    await page.waitForTimeout(60)
  }
  check(await page.evaluate(() => { const g = JSON.parse(localStorage.getItem('zapiti.v1.game')); return g === null || g.state.handNumber > 1 }), `${label}: la partida avanza y se guarda`)
  check(!(await overflow(page)), `${label}: la mesa no desborda`)
  await shot(page, `mesa-${label}-final`)
  if (!(await page.$('.hand-end h2:has-text("artida")'))) {
    const before = await page.textContent('.score')
    await page.reload()
    await page.waitForSelector('.score')
    check((await page.textContent('.score')) === before, `${label}: se reanuda tras recargar`)
  }
  await page.context().close()
}

async function quick(label, viewport) {
  const page = await open(viewport, `rápida ${label}`)
  await page.evaluate(() => localStorage.setItem('zapiti.v1.settings', JSON.stringify({ pace: 0.3 })))
  await page.reload()
  await page.getByRole('button', { name: 'Rápida' }).click()
  await shot(page, `rapida-${label}-inicio`)
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  check((await page.textContent('.deals')) === 'Reparto 1 de 4', `${label}: la partida rápida cuenta los repartos`)
  await shot(page, `rapida-${label}-mesa`)
  check(!(await overflow(page)) && (await page.evaluate(() => [...document.querySelectorAll('.score *')].every((e) => e.getBoundingClientRect().right <= innerWidth))), `${label}: el marcador de la rápida cabe`)
  const over = '.hand-end h2:has-text("artida")'
  const end = Date.now() + 90000
  while (Date.now() < end && !(await page.$(over))) {
    for (const s of ['.hand-end button', '.controls .act.gold', '.mine > .hand button:enabled']) {
      const b = await page.$(s)
      if (b) { await b.click({ timeout: 400 }).catch(() => {}); break }
    }
    await page.waitForTimeout(60)
  }
  check(!!(await page.$(over)), `${label}: la partida rápida termina`)
  const m = await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.ranking'))?.matches[0])
  check(!!m && m.won === ((await page.textContent(over)).includes('ganada')), `${label}: el resultado coincide con el ranking`)
  await shot(page, `rapida-${label}-final`)
  await page.context().close()
}

const sizes = { movil: { width: 390, height: 844 }, escritorio: { width: 1280, height: 800 }, pequeno: { width: 320, height: 568 } }
const suites = {
  lecciones: lessons, paginas: pages, idiomas: languages, anotador: scorebook, ligas: leagues,
  'mesa-movil': () => game('movil', sizes.movil), 'mesa-escritorio': () => game('escritorio', sizes.escritorio), 'mesa-pequeno': () => game('pequeno', sizes.pequeno),
  'rapida-movil': () => quick('movil', sizes.movil), 'rapida-pequeno': () => quick('pequeno', sizes.pequeno),
}
// `npm run e2e -- idiomas anotador` recorre solo esas partes.
const chosen = process.argv.slice(2)
const run = (names) => Promise.all(names.filter((name) => !chosen.length || chosen.includes(name)).map((name) => suites[name]()))
// Las partidas van contra reloj: los idiomas esperan para no quitarles CPU.
await run(Object.keys(suites).filter((name) => name !== 'idiomas'))
await run(['idiomas'])
await browser.close()
await server.close()
if (errors.length) { console.error('\nFallos:\n' + [...new Set(errors)].join('\n')); process.exit(1) }
