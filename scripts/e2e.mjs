// Recorrido por la app compilada: `npm run build && npm run e2e`.
import { mkdirSync } from 'node:fs'
import { preview } from 'vite'
import { launch } from './browser.mjs'

const SHOTS = 'e2e-shots'
mkdirSync(SHOTS, { recursive: true })
const server = await preview({ preview: { port: 4199 }, logLevel: 'error' })
const url = 'http://localhost:4199/'
const browser = await launch()
const errors = []
const check = (ok, what) => { console.log(`${ok ? 'ok ' : 'MAL'} ${what}`); if (!ok) errors.push(what) }

async function open(viewport, name) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block' })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`) })
  await page.goto(url)
  return page
}
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/${name}.png` })
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('button, a, .felt')].some((e) => { const r = e.getBoundingClientRect(); return !e.closest('.rv-hands') && r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) }))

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
    for (const path of ['', 'aprender', 'ranking', 'anotador', 'reglas', 'ajustes', 'historial']) {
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
  check(!(await overflow(page)), `${label}: caben los botones del final`)
  await page.getByRole('link', { name: 'Repasar' }).click()
  await page.waitForSelector('.review')
  let steps = 0
  while (!(await page.$('.rv-foot .gold:has-text("Terminar")')) && steps++ < 400) {
    if (await overflow(page)) { errors.push(`${label}: el repaso desborda en el paso ${steps}`); break }
    await page.click('.rv-foot .gold')
  }
  check(steps > 15 && steps < 400, `${label}: el repaso recorre la partida entera`)
  await page.click('.rv-foot .gold')
  await page.waitForSelector('.games .grade', { timeout: 15000 })
  await shot(page, `historial-${label}`)
  check(!(await overflow(page)), `${label}: el historial no desborda`)
  await page.context().close()
}

/** Partida preparada: se rechaza un truco con las dos mejores cartas y se tira mal una carta. */
const FLAWED = {
  at: '2026-12-30T10:00:00.000Z', seed: 4, // Remedios enfrente: el nombre más largo
  skills: ['aprendiz', 'aprendiz', 'aprendiz'], won: false, scores: [0, 2], chicas: [0, 1],
  rules: { players: 4, chicaTarget: 30, chicasToWin: 1, handLimit: 4, alVerStake: 2, alVerFold: 2, lockTightFinish: true, allTied: 'mano' },
  hands: [
    { scores: [0, 0], chicas: [0, 0], handNumber: 1, mano: 1, cards: [['4-bastos', '7-copas', '4-oros'], ['3-oros', '6-oros', '10-oros'], ['5-copas', '6-copas', '10-copas'], ['5-bastos', '6-bastos', '10-bastos']],
      events: [{ type: 'sena', seat: 2, sena: 'nada', seenBy: [0] }, { type: 'sena', seat: 1, sena: 'cuatro', seenBy: [] }, { type: 'bet', seat: 1 }, { type: 'answer', seat: 0, answer: 'no-quiero' }] },
    { scores: [0, 1], chicas: [0, 0], handNumber: 2, mano: 2, cards: [['7-oros', '3-espadas', '4-copas'], ['3-copas', '6-oros', '10-oros'], ['5-copas', '6-copas', '10-copas'], ['2-bastos', '6-bastos', '10-bastos']],
      events: [{ type: 'play', seat: 2, card: '10-copas' }, { type: 'play', seat: 3, card: '2-bastos' }, { type: 'play', seat: 0, card: '4-copas' }, { type: 'play', seat: 1, card: '6-oros' }] },
  ],
}

// Muchas manos: la tira tiene que desplazarse sin ensanchar la pantalla.
FLAWED.hands.push(...Array.from({ length: 12 }, (_, i) => ({ ...FLAWED.hands[1], handNumber: i + 3, events: [] })))

async function review(label, viewport) {
  const page = await open(viewport, `repaso ${label}`)
  await page.evaluate((g) => localStorage.setItem('zapiti.v1.games', JSON.stringify([g])), FLAWED)
  await page.reload()
  await page.getByRole('link', { name: /Repasa tus partidas/ }).click()
  await page.click('.games a')
  await shot(page, `repaso-${label}-reparto`)
  await page.click('.rv-foot .gold')
  await shot(page, `repaso-${label}-sena`)
  await page.click('.rv-foot .gold')
  check((await page.textContent('.rv-panel')).includes('no la ves'), `${label}: no se revela una seña que no viste`)
  await page.getByRole('button', { name: 'Ver cartas' }).click()
  check((await page.textContent('.rv-panel')).includes('Era falsa'), `${label}: con las cartas a la vista se sabe si mentía`)
  await shot(page, `repaso-${label}-abierto`)
  await page.getByRole('button', { name: 'Tapar cartas' }).click()
  await page.getByRole('button', { name: 'Siguiente fallo' }).click()
  await shot(page, `repaso-${label}-reto`)
  check(!(await overflow(page)), `${label}: el reto cabe`)
  await page.locator('.rv-panel').getByRole('button', { name: 'Quiero', exact: true }).click()
  check((await page.textContent('.rv-verdict')).includes('¡Eso es!'), `${label}: se puede corregir una decisión`)
  await shot(page, `repaso-${label}-resuelto`)
  await page.getByRole('button', { name: 'Siguiente fallo' }).click()
  await shot(page, `repaso-${label}-carta`)
  await page.getByRole('button', { name: 'Ver la respuesta' }).click()
  check((await page.textContent('.rv-verdict')).toLowerCase().includes('tres de espadas'), `${label}: explica qué carta era mejor`)
  await shot(page, `repaso-${label}-respuesta`)
  await page.locator('.rv-hands button').nth(5).click()
  await shot(page, `repaso-${label}-mano-larga`)
  const cut = await page.evaluate(() => { const f = document.querySelector('.felt').getBoundingClientRect(); return [...document.querySelectorAll('.felt .card, .felt .name')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < f.left || r.right > f.right || r.bottom > f.bottom }).length })
  check(cut === 0 && !(await overflow(page)), `${label}: con todas las cartas y el nombre más largo, nada se sale del tapete`)
  await page.goto(`${url}#/repaso/123`)
  check((await page.textContent('h1')).includes('No se puede repasar'), `${label}: avisa si la partida no existe`)
  await page.context().close()
}

const MOVIL = { width: 390, height: 844 }
const PEQUENO = { width: 320, height: 568 }
const ESCRITORIO = { width: 1280, height: 800 }
const FLOWS = {
  repaso: () => [review('movil', MOVIL), review('pequeno', PEQUENO), review('escritorio', ESCRITORIO), review('estrecho', { width: 360, height: 800 })],
  rapida: () => [quick('movil', MOVIL), quick('pequeno', PEQUENO)],
  lecciones: () => [lessons()],
  paginas: () => [pages()],
  anotador: () => [scorebook()],
  mesa: () => [game('movil', MOVIL), game('escritorio', ESCRITORIO), game('pequeno', PEQUENO)],
}
// `npm run e2e -- repaso rapida` recorre solo esas partes.
const wanted = process.argv.slice(2).filter((a) => a in FLOWS)
await Promise.all((wanted.length ? wanted : Object.keys(FLOWS)).flatMap((f) => FLOWS[f]()))
await browser.close()
await server.close()
if (errors.length) { console.error('\nFallos:\n' + [...new Set(errors)].join('\n')); process.exit(1) }
