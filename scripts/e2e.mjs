// Recorrido por la app compilada: `npm run build && npm run e2e`.
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
import { launch } from './browser.mjs'

const SHOTS = 'e2e-shots'
mkdirSync(SHOTS, { recursive: true })
const server = await preview({ preview: { port: 4199, strictPort: false }, logLevel: 'error' })
const url = server.resolvedUrls.local[0]
const browser = await launch()
const errors = []
const check = (ok, what) => { console.log(`${ok ? 'ok ' : 'MAL'} ${what}`); if (!ok) errors.push(what) }

/** Antes de cada carga: mesa plana y, si no se dice otra cosa, lo que hay que ganar, cerrado, como en la versión final. */
const CLOSED = () => { const k = 'zapiti.v1.settings'; localStorage.setItem(k, JSON.stringify({ table3d: false, testing: false, ...JSON.parse(localStorage.getItem(k) ?? '{}') })) }
/** Las partidas van contra reloj, así que se prueban en la mesa plana; `escena` prueba la 3D. */
async function open(viewport, name, locale = 'es-ES', { flat = true, offline = false } = {}) {
  const context = await browser.newContext({ viewport, locale, deviceScaleFactor: 1, serviceWorkers: offline ? 'allow' : 'block' })
  if (flat) await context.addInitScript(CLOSED)
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`) })
  await page.goto(url)
  return page
}
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/${name}.png` })
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('button, a, .felt')].some((e) => { const r = e.getBoundingClientRect(); return !e.closest('.rv-hands, .families, .strip, .kinds') && r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) }))
/** Espera a que salga algo que llega con un cambio de ruta. */
const appears = (locator) => locator.waitFor({ timeout: 5000 }).then(() => true, () => false)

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
  for (const [label, viewport] of [['movil', { width: 390, height: 844 }], ['pequeno', { width: 320, height: 568 }], ['escritorio', { width: 1280, height: 800 }], ['horizontal', sizes.horizontal]]) {
    const page = await open(viewport, label)
    for (const path of ['', 'aprender', 'ranking', 'anotador', 'reglas', 'ajustes', 'historial', 'reto', 'guiada', 'perfil', 'logros', 'cuaderno', 'familias', 'alacena', 'gira', 'mercado', 'mercado/ropa', 'mercado/mesa']) {
      await page.goto(`${url}#/${path}`)
      await page.waitForTimeout(120)
      check(!(await overflow(page)), `${label}: /${path} no desborda`)
      await shot(page, `${label}-${path.replace('/', '-') || 'inicio'}`)
    }
    await page.goto(`${url}#/reglas`)
    for (const t of ['Cartas', 'Señas', 'Arrayar']) { await page.getByRole('tab', { name: t }).click(); await shot(page, `${label}-reglas-${t}`) }
    await page.context().close()
  }
}

/** Los textos cambian de largo con el idioma: ninguna pantalla puede desbordar. */
/** Las pantallas que se recorren en cada idioma. */
const PAGES = ['', 'aprender', 'ranking', 'anotador', 'reglas', 'ajustes', 'reto', 'guiada', 'perfil', 'logros', 'cuaderno', 'familias', 'alacena', 'gira', 'mercado', 'mercado/ropa', 'mercado/mesa']
async function languages() {
  for (const [id, tag, play] of [['en', 'en-GB', 'Sit at the table'], ['pt', 'pt-PT', 'Sentar-se à mesa'], ['fr', 'fr-FR', 'S’asseoir à table']]) {
    const page = await open({ width: 320, height: 640 }, id, tag)
    check((await page.getAttribute('html', 'lang')) === tag, `${id}: se elige solo según el dispositivo`)
    for (const path of PAGES) {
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
    for (const path of ['ajustes', ...PAGES.slice(1), '']) {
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
  await page.evaluate(() => localStorage.setItem('zapiti.v1.settings', JSON.stringify({ pace: 0.65, table3d: false })))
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
  check(await page.evaluate(() => [...document.querySelectorAll('.tray button, .controls button, .mine > .hand button')].every((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 })), `${label}: la mano, los botones y la bandeja de señas quedan a la vista`)
  check(await page.evaluate(() => [...document.querySelectorAll('.controls .act:enabled')].every((e) => { const r = e.getBoundingClientRect(); let n = 0; for (let y = r.top - 12; y < r.bottom + 12; y++) if (e.contains(document.elementFromPoint(r.left + r.width / 2, y))) n++; return n >= 44 })), `${label}: los botones se aciertan en 44 puntos de alto`)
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
    for (const s of ['.hand-end button', '.controls button.act.gold', '.mine > .hand button:enabled']) {
      const b = await page.$(s)
      if (b) { await b.click({ timeout: 400 }).catch(() => {}); break }
    }
    await page.waitForTimeout(60)
  }
  check(await page.evaluate(() => { const g = JSON.parse(localStorage.getItem('zapiti.v1.game')); return g === null || g.state.handNumber > 1 }), `${label}: la partida avanza y se guarda`)
  check(!(await overflow(page)), `${label}: la mesa no desborda`)
  await shot(page, `mesa-${label}-final`)
  if (!(await page.$('.hand-end h2:has-text("artida")'))) {
    // En pausa: si no, entre leer el marcador y recargar un rival puede subir la apuesta.
    await page.click('.score .icon-btn')
    const before = await page.textContent('.score')
    await page.reload()
    await page.waitForSelector('.score')
    check((await page.textContent('.score')) === before, `${label}: se reanuda tras recargar`)
  }
  await page.context().close()
}

async function quick(label, viewport) {
  const page = await open(viewport, `rápida ${label}`)
  await page.evaluate(() => {
    localStorage.setItem('zapiti.v1.settings', JSON.stringify({ pace: 0.3, table3d: false }))
    // A un paso de Plata: si se gana, el final es el que más cosas cuenta.
    localStorage.setItem('zapiti.v1.ranking', JSON.stringify({ rating: 949, tier: 'bronce-1', best: 'bronce-1', streak: 2, bestStreak: 2, matches: [] }))
  })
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
    for (const s of ['.hand-end button', '.controls button.act.gold', '.mine > .hand button:enabled']) {
      const b = await page.$(s)
      if (b) { await b.click({ timeout: 400 }).catch(() => {}); break }
    }
    await page.waitForTimeout(60)
  }
  check(!!(await page.$(over)), `${label}: la partida rápida termina`)
  const m = await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.ranking'))?.matches[0])
  check(!!m && m.won === ((await page.textContent(over)).includes('ganada')), `${label}: el resultado coincide con el ranking`)
  const files = await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.dossier')))
  check(Object.values(files).filter((d) => d.games === 1 && d.won === Number(m.won)).length === 2, `${label}: la partida se apunta en la ficha de los dos rivales`)
  await shot(page, `rapida-${label}-final`)
  check((await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('zapiti.v1.places') ?? '{}')).reduce((a, b) => a + b, 0))) === Number(m.won), `${label}: la victoria se apunta en su escenario`)
  check(await page.evaluate(() => document.querySelector('.hand-end').getBoundingClientRect().bottom <= innerHeight), `${label}: el final cabe a lo alto`)
  check(await page.evaluate(() => { const n = document.querySelector('.news'), p = n.firstElementChild ?? n.appendChild(document.createElement('p')); p.textContent ||= 'Novedad'; for (let i = 0; i < 9; i++) n.append(p.cloneNode(true)); return document.querySelector('.hand-end .controls').getBoundingClientRect().bottom <= innerHeight }), `${label}: el final cabe aunque haya muchas novedades`)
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

/** Lo guardado por cada versión publicada se abre y la partida a medias continúa. */
async function oldSaves() {
  const dir = 'src/storage/muestras'
  for (const file of readdirSync(dir)) {
    const data = JSON.parse(readFileSync(join(dir, file), 'utf8')), label = `guardado ${file.slice(0, -5)}`, { state } = data.game
    const page = await open({ width: 390, height: 844 }, label)
    await page.goto(`${url}#/reglas`)
    await page.evaluate((d) => { for (const [k, v] of Object.entries(d)) localStorage.setItem(`zapiti.v1.${k}`, JSON.stringify(v)) }, data)
    await page.reload()
    for (const path of ['ranking', 'anotador', 'historial', 'logros', 'perfil', '']) { await page.goto(`${url}#/${path}`); await page.waitForTimeout(80) }
    await page.click('.resume a.btn')
    await page.waitForSelector('.mine > .hand button')
    check((await page.$$('.mine > .hand button')).length === state.hand.cards[0].length && !/undefined|NaN/.test(await page.textContent('#root')), `${label}: la partida sigue con sus cartas`)
    let moved = false
    for (const end = Date.now() + 25000; !moved && Date.now() < end; await page.waitForTimeout(60)) {
      for (const s of ['.hand-end button', '.controls button.act.gold', '.mine > .hand button:enabled']) { const b = await page.$(s); if (b) { await b.click({ timeout: 400 }).catch(() => {}); break } }
      moved = await page.evaluate((before) => { const g = JSON.parse(localStorage.getItem('zapiti.v1.game')); return !g || g.state.handNumber > before }, state.handNumber)
    }
    check(moved, `${label}: se puede seguir jugando`)
    const { matches } = await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.ranking')))
    check(data.ranking.matches.every((m) => matches.some((n) => n.at === m.at)), `${label}: el ranking conserva sus partidas`)
    await page.context().close()
  }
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

/** Los textos traducidos son más largos: el repaso tiene que caber también en el móvil más pequeño. */
async function reviewLanguages() {
  await Promise.all([['en', 'en-GB', 'swords'], ['pt', 'pt-PT', 'espadas'], ['fr', 'fr-FR', 'épées'], ['manegu', null, 'espás'], ['valverdeiru', null, 'espás'], ['lagarteiru', null, 'ispás']].map(async ([id, tag, suit]) => {
    const page = await open({ width: 320, height: 568 }, `repaso ${id}`, tag ?? 'es-ES')
    await page.evaluate((g) => localStorage.setItem('zapiti.v1.games', JSON.stringify([g])), FLAWED)
    // A Fala no la trae ningún dispositivo: se elige en Ajustes.
    if (!tag) { await page.goto(`${url}#/ajustes`); await page.locator('select').first().selectOption(id) }
    await page.reload()
    await page.goto(`${url}#/historial`)
    await page.waitForSelector('.games .grade')
    check(!(await overflow(page)), `${id}: el historial no desborda`)
    await shot(page, `historial-${id}`)
    await page.click('.games a')
    await page.waitForSelector('.rv-foot')
    let fits = true
    let text = ''
    for (let i = 0; i < 10; i++) {
      if (await page.$('.rv-reveal')) { fits &&= !(await overflow(page)); await shot(page, `repaso-${id}-reto-${i}`); await page.click('.rv-reveal') }
      fits &&= !(await overflow(page)) && (await page.evaluate(() => document.querySelector('.rv-foot').getBoundingClientRect().bottom <= innerHeight + 1 && document.querySelector('.rv-felt').clientHeight > 150))
      text += await page.textContent('.rv-panel')
      await shot(page, `repaso-${id}-${i}`)
      await page.click('.rv-foot .gold')
    }
    check(fits, `${id}: el repaso cabe en cada paso`)
    check(text.includes(suit), `${id}: el repaso sale traducido`)
    await page.context().close()
  }))
}

/** Echa una carta en cuanto toca. Sin tarjeta gráfica la mesa en 3D va varias veces más despacio que el reloj: se espera con holgura. Si antes un rival apuesta, hay que contestarle o la partida no sigue. */
async function playCard(page) {
  const card = page.locator('.mine > .hand button:enabled').first()
  const pending = page.locator('.hand-end button, .controls button.act.gold').first()
  for (const end = Date.now() + 150000; Date.now() < end; await page.waitForTimeout(250)) {
    if (await card.isVisible()) return card.click({ timeout: 15000 })
    if (await pending.isVisible()) await pending.click({ timeout: 2000 }).catch(() => {})
  }
  throw new Error('no llega el turno de echar una carta')
}

/** La mesa en 3D: carga, se mira a un jugador, se juega una carta y funciona sin conexión o sin WebGL. */
async function scene() {
  const ready = (page) => page.waitForSelector('.table.lista', { timeout: 90000 }).then(() => true, () => false)
  const page = await open({ width: 360, height: 740 }, 'escena', 'es-ES', { flat: false, offline: true })
  await page.getByRole('button', { name: 'Rápida' }).click()
  const places = page.locator('dialog .places button')
  const test = async (value) => {
    await page.goto(page.url().split('#')[0] + '#/ajustes')
    await page.getByRole('group', { name: 'Modo de prueba' }).getByRole('button', { name: value }).click()
  }
  await test('No')
  await page.click('.back')
  await page.getByRole('button', { name: 'Rápida' }).click()
  await page.click('.place-now')
  check((await places.count()) === 7 && (await places.and(page.locator(':enabled')).count()) === 1, 'escena: en Bronce solo está abierta la plaza')
  await shot(page, 'escena-sitios-cerrados')
  await places.first().click()
  check((await places.count()) === 3 && (await places.and(page.locator(':enabled')).count()) === 1, 'escena: las otras variantes piden victorias')
  await page.keyboard.press('Escape')
  await test('Sí')
  await page.click('.back')
  await page.getByRole('button', { name: 'Rápida' }).click()
  await page.click('.place-now')
  check((await places.and(page.locator(':enabled')).count()) === 7 && !(await overflow(page)), 'escena: con el modo de prueba se abren los siete sitios')
  await shot(page, 'escena-sitios')
  await page.getByRole('button', { name: /El Ayuntamiento/ }).click()
  check((await places.and(page.locator(':enabled')).count()) === 3 && !(await overflow(page)), 'escena: y sus tres variantes')
  await shot(page, 'escena-variantes')
  await page.getByRole('button', { name: 'Ayuntamiento de boda' }).click()
  check((await page.locator('dialog').count()) === 0 && (await page.textContent('.place-now')).includes('Ayuntamiento de boda'), 'escena: la variante elegida queda en Inicio')
  await shot(page, 'escena-inicio')
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  check(await ready(page), 'escena: la mesa en 3D carga')
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.game')).place === 'ayuntamiento-boda'), 'escena: se juega donde se ha elegido')
  await page.waitForTimeout(3000)
  await shot(page, 'escena-mesa')
  check(!(await overflow(page)), 'escena: la mesa en 3D no desborda')
  await page.click('[data-seat="2"] .face', { timeout: 30000 })
  check(!!(await page.waitForSelector('.seat.arriba.watched', { timeout: 15000, state: 'attached' }).catch(() => null)), 'escena: se mira a un jugador tocándole')
  await page.waitForTimeout(3000)
  await shot(page, 'escena-mirada')
  await playCard(page)
  await page.waitForFunction(() => document.querySelectorAll('.mine > .hand button').length === 2, null, { timeout: 15000 })
  await page.waitForTimeout(3000)
  await shot(page, 'escena-jugada')
  check(!(await overflow(page)), 'escena: tras jugar tampoco desborda')
  await page.evaluate(() => navigator.serviceWorker.ready)
  // `waitForFunction` no espera a las promesas: se cuenta desde aquí hasta que estén los quince personajes de las dos primeras ligas.
  const kept = () => page.evaluate(async () => (await (await caches.open('personajes')).keys()).length)
  for (let i = 0; i < 120 && (await kept()) < 15 * 9; i++) await page.waitForTimeout(500)
  check((await kept()) >= 15 * 9, 'escena: los personajes cercanos se guardan para jugar sin conexión')
  check(await page.evaluate(async () => !(await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).some((r) => r.url.includes('jugador-eusebio'))))).some(Boolean)), 'escena: solo se descargan los personajes cercanos')
  await page.context().setOffline(true)
  await page.reload()
  check(await ready(page), 'escena: sin conexión también funciona')
  await page.context().close()

  const old = await open({ width: 390, height: 844 }, 'sin webgl', 'es-ES', { flat: false })
  await old.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return type.startsWith('webgl') ? null : get.call(this, type, ...rest) } })
  old.removeAllListeners('console') // three.js avisa en la consola de que no hay WebGL
  await old.reload()
  await old.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await old.waitForSelector('.table:not(.en3d) .seat svg.portrait', { timeout: 30000 })
  check(true, 'escena: sin WebGL se juega en la mesa plana')
  await old.goto(`${url}#/mercado`)
  check(await appears(old.locator('.stalls')) && !(await old.getByRole('button', { name: 'Pasear por la plaza' }).count()), 'escena: y el mercado va en lista')
  await old.context().close()
}

/** Publica una versión nueva con la app abierta: debe llegar sola y sin cortar la partida. */
async function updates() {
  const dir = mkdtempSync(join(tmpdir(), 'zapiti-'))
  cpSync('dist', dir, { recursive: true })
  const publish = (version) => {
    const edit = (file, from, to) => { const text = readFileSync(join(dir, file), 'utf8'); if (!from.test(text)) throw new Error(`${file}: no se puede cambiar`); writeFileSync(join(dir, file), text.replace(from, to)) }
    edit('index.html', /<title>[^<]*/, `<title>${version}`)
    edit('sw.js', /(url:"index\.html",revision:")[^"]*/, `$1${version}`)
    // Como en una publicación real, cambia el nombre de algún archivo.
    const [, css] = readFileSync(join(dir, 'index.html'), 'utf8').match(/assets\/(index-[^"]*\.css)/)
    renameSync(join(dir, 'assets', css), join(dir, 'assets', `index-${version}.css`))
    for (const file of ['index.html', 'sw.js']) edit(file, new RegExp(css.replaceAll('.', '\\.')), `index-${version}.css`)
  }
  const site = await preview({ build: { outDir: dir }, preview: { port: 4299, strictPort: false }, logLevel: 'error' })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES' })
  await context.addInitScript(CLOSED)
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(`actualiza: ${e.message}`))
  const arrives = (version) => page.waitForFunction((v) => document.title === v, version, { timeout: 30000 }).then(() => true, () => false)
  await page.goto(site.resolvedUrls.local[0])
  await page.evaluate(() => { window.primera = true })
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 })
  await page.waitForTimeout(500)
  check(await page.evaluate(() => window.primera === true), 'actualiza: la primera visita no se recarga')

  publish('dos')
  await page.reload()
  check(await arrives('dos'), 'actualiza: al abrir la app llega la versión nueva sola')

  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForSelector('.mine > .hand button')
  publish('tres')
  await page.evaluate(() => {
    window.misma = true
    navigator.serviceWorker.addEventListener('controllerchange', () => { window.lista = true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForFunction(() => window.lista, null, { timeout: 30000 })
  await page.waitForTimeout(1000)
  check(await page.evaluate(() => window.misma === true && location.hash.includes('mesa')), 'actualiza: no corta la partida en curso')
  await page.evaluate(() => { location.hash = '#/' })
  check(await arrives('tres'), 'actualiza: al salir de la mesa llega la versión nueva')
  check(await page.evaluate(() => !!JSON.parse(localStorage.getItem('zapiti.v1.game'))), 'actualiza: la partida guardada se conserva')

  // Con la partida a la vista espera; en segundo plano, se pone al día y la partida sigue.
  await page.evaluate(() => { location.hash = '#/mesa' })
  await page.waitForSelector('.mine > .hand button')
  await page.evaluate(() => { window.lista = false; navigator.serviceWorker.addEventListener('controllerchange', () => { window.lista = true }) })
  publish('cuatro')
  await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')) })
  await page.waitForFunction(() => window.lista, null, { timeout: 30000 })
  await page.waitForTimeout(1000)
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden' }); document.dispatchEvent(new Event('visibilitychange')) })
  check(await arrives('cuatro') && await page.waitForSelector('.mine > .hand button').then(() => true, () => false), 'actualiza: en segundo plano llega la versión nueva y la partida continúa')

  // Al reabrir, aunque sea en la mesa, sale la publicada sin esperar a la descarga.
  publish('cinco')
  await page.reload()
  check(await page.title() === 'cinco', 'actualiza: al reabrir en plena partida sale ya la versión nueva')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()
  check(await page.waitForSelector('.mine > .hand button').then(() => true, () => false), 'actualiza: sin conexión se abre la guardada')
  await context.close()
  await site.close()
  rmSync(dir, { recursive: true, force: true })
}

/** Juega lo que toque hasta que `done` se cumpla. */
async function playUntil(page, done, ms = 45000) {
  for (const end = Date.now() + ms; Date.now() < end && !(await done()); await page.waitForTimeout(60))
    for (const s of ['.status-row .chip', '.controls.answering .act.gold', '.mine > .hand button:enabled']) {
      const b = await page.$(s)
      if (b) { await b.click({ timeout: 400 }).catch(() => {}); break }
    }
  return done()
}

/** Reto diario: tres manos, estrellas, racha y lo que se cuenta al acabar cada una. */
async function daily(label, viewport) {
  const page = await open(viewport, `reto ${label}`)
  await page.evaluate(() => localStorage.setItem('zapiti.v1.settings', JSON.stringify({ pace: 0.3, table3d: false })))
  await page.reload()
  await page.getByRole('link', { name: /Reto diario/ }).click()
  await shot(page, `reto-${label}-inicio`)
  check(!(await overflow(page)), `${label}: la portada del reto no desborda`)
  await page.getByRole('link', { name: 'Empezar el reto' }).click()
  for (let i = 1; i <= 3; i++) {
    await page.waitForFunction((n) => document.querySelector('.deals')?.textContent === `Mano ${n} de 3`, i)
    if (i === 2) {
      await page.waitForSelector('.answering')
      check(!(await overflow(page)) && (await page.textContent('.answering')).includes('pierdes 1'), `${label}: antes de contestar se ve lo que hay en juego`)
    }
    await shot(page, `reto-${label}-${i}`)
    check(await playUntil(page, async () => !!(await page.$('.hand-end'))), `${label}: la mano ${i} del reto termina`)
    await page.waitForTimeout(400)
    await shot(page, `reto-${label}-${i}-fin`)
    check(!(await overflow(page)), `${label}: el final de la mano ${i} cabe`)
    const retry = page.getByRole('button', { name: 'Repetir esa jugada' })
    if (await retry.isVisible()) {
      const stars = await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.daily')).stars.length)
      await retry.click()
      check(await playUntil(page, async () => !!(await page.$('.hand-end'))), `${label}: se puede repetir la jugada clave`)
      check(await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.daily')).stars.length) === stars, `${label}: repetir no puntúa`)
      await page.getByRole('button', { name: 'Volver a la partida' }).click()
    }
    await page.locator('.hand-end .gold').click()
  }
  await page.waitForSelector('.result')
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.daily')))
  check(saved.streak === (saved.total ? 1 : 0) && saved.stars.length === 3 && saved.current === null, `${label}: la racha solo cuenta si se consigue alguna mano`)
  check(!(await overflow(page)), `${label}: el resultado del reto no desborda`)
  await shot(page, `reto-${label}-resultado`)
  await page.goto(`${url}#/reto/mesa`)
  await page.waitForSelector('.trials')
  check(true, `${label}: el reto de hoy no se puede volver a puntuar`)

  const kept = () => page.evaluate(() => ['daily', 'ranking'].map((k) => localStorage.getItem(`zapiti.v1.${k}`)).join())
  const before = await kept()
  await page.getByRole('link', { name: /^Repetir/ }).first().click()
  check(await playUntil(page, async () => !!(await page.$('.hand-end'))), `${label}: se repite una mano del reto`)
  await page.waitForTimeout(400)
  await shot(page, `reto-${label}-repetida`)
  check(!(await overflow(page)) && (await page.textContent('.hand-end')).includes('Cuenta tu primer resultado'), `${label}: se avisa de que cuenta el primer resultado`)
  check(await kept() === before, `${label}: repetir no cambia estrellas, racha ni puntos`)
  await page.getByRole('button', { name: 'Volver al reto' }).click()
  await page.waitForSelector('.trials')

  // Ayer se sumó: hoy la racha está en juego, y se ve en Inicio y en el Ranking.
  await page.evaluate(() => {
    const d = new Date(); d.setDate(d.getDate() - 1)
    const last = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
    localStorage.setItem('zapiti.v1.daily', JSON.stringify({ day: last, stars: [3, 2, 0], current: null, last, streak: 5, best: 5, total: 31, perfect: 1 }))
  })
  await page.goto(`${url}#/`); await page.reload()
  const card = page.locator('.daily-card')
  check((await card.textContent()).includes('para no perder la racha') && (await card.boundingBox()).y + 80 < viewport.height, `${label}: Inicio avisa de la racha sin bajar`)
  check(!(await overflow(page)), `${label}: Inicio con racha no desborda`)
  await shot(page, `reto-${label}-racha-inicio`)
  await page.goto(`${url}#/ranking`)
  check((await page.textContent('.daily-streak')).includes('Faltan 2 días para el tapete azul'), `${label}: el Ranking dice la racha de retos y el próximo premio`)
  check(!(await overflow(page)), `${label}: el Ranking con racha no desborda`)
  await shot(page, `reto-${label}-racha-ranking`)
  await page.context().close()
}

/** Contar al compañero una seña cazada a un rival, desde Hablar y al contestar una apuesta. */
/** Sigue al guía tocando solo lo que señala, como quien no ha jugado nunca. */
async function guided(label, viewport) {
  const page = await open(viewport, `guiada ${label}`)
  await page.getByRole('link', { name: /Primera partida guiada/ }).click()
  check(!(await overflow(page)), `${label}: la portada de la partida guiada no desborda`)
  await page.getByRole('link', { name: 'Empezar' }).click()
  const button = (name) => page.$(`.controls [data-control="${name}"]`)
  for (let i = 1; i <= 7; i++) {
    await page.waitForFunction((n) => document.querySelector('.deals')?.textContent === `Mano ${n} de 7` && document.querySelector('.coach'), i)
    if (i === 1) check(!(await page.$('.controls')), `${label}: se empieza solo con las cartas`)
    if (i === 5) check(!!(await button('senas')) && !(await button('apuesta')), `${label}: el botón de señas llega en la quinta mano`)
    let wide = false
    const end = Date.now() + 45000
    while (!(await page.$('.hand-end')) && Date.now() < end) {
      wide ||= await overflow(page)
      const at = await page.evaluate(() => { const r = document.querySelector('.cue')?.getBoundingClientRect(); return r ? [r.x + r.width / 2, r.y + r.height / 2] : null })
      if (at) await page.mouse.click(...at)
      await page.waitForTimeout(300)
    }
    wide ||= await overflow(page)
    await shot(page, `guiada-${label}-${i}-fin`)
    check(!wide, `${label}: la mano guiada ${i} cabe`)
    check((await page.textContent('.hand-end .gold')).trim() === (i === 7 ? 'Terminar' : 'Mano siguiente'), `${label}: tocando lo que se señala sale la mano guiada ${i}`)
    await page.locator('.hand-end .gold').click()
  }
  await page.waitForSelector('.result')
  check(!(await overflow(page)) && (await page.$$('.trials .done')).length === 7, `${label}: la partida guiada se completa`)
  const kept = () => page.evaluate(() => ['guide', 'ranking', 'dossier', 'games'].map((k) => localStorage.getItem(`zapiti.v1.${k}`)).join())
  const before = await kept()
  check(before.endsWith(',,,'), `${label}: la partida guiada no cuenta en el ranking, las fichas ni el historial`)
  // Al repetir, no querer el truco gasta la mano: se ofrece repetirla y el avance no cambia.
  await page.getByRole('link', { name: 'Repetir: Contestar al truco' }).click()
  await page.getByRole('button', { name: /No quiero/ }).click()
  await page.waitForSelector('.hand-end')
  check((await page.textContent('.hand-end .gold')).includes('Repetir la mano'), `${label}: si no sale, se puede repetir`)
  await page.getByRole('button', { name: 'Volver a la lista' }).click()
  await page.waitForSelector('.trials')
  check(await kept() === before, `${label}: repetir no cambia el avance`)
  await page.goto(`${url}#/`)
  await page.waitForSelector('.daily-card')
  check(!(await page.$('.guide-card')), `${label}: al acabarla, Inicio deja de ofrecerla`)
  await page.context().close()
}

async function telling(label, viewport) {
  const page = await open(viewport, `aviso ${label}`)
  await page.evaluate(() => localStorage.setItem('zapiti.v1.settings', JSON.stringify({ pace: 0.5, table3d: false })))
  await page.reload()
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForSelector('.controls')
  check(!(await page.$('.badge')), `${label}: sin señas vistas no hay nada que contar`)
  let told = false, chips = false, stretched = false
  const start = Date.now()
  // Que un rival apueste depende del reparto: para medir la respuesta se espera más que para lo demás.
  while (Date.now() - start < (stretched ? 80000 : 180000) && !(told && chips && stretched)) {
    if (!(await page.$('.seat.derecha.watched'))) await page.click('.seat.derecha .face', { timeout: 400 }).catch(() => {})
    if (!stretched && (await page.$('.controls.answering .act.red'))) {
      // El peor caso no sale en todas las partidas: se ponen los textos más largos y se mide.
      const fits = await page.evaluate(() => {
        const red = document.querySelector('.controls.answering .act.red'), coins = [...document.querySelectorAll('.score .coins')]
        if (!red) return null
        // Sobre una copia, para no tocar los nodos de React.
        const long = red.cloneNode()
        long.innerHTML = 'Ahorrisi<small>por 18</small>'
        red.style.display = 'none'
        red.after(long)
        const inside = [...document.querySelectorAll('.controls .act, .mine, .score')].every((e) => e.getBoundingClientRect().right <= innerWidth) && coins.every((e) => e.getBoundingClientRect().right <= innerWidth)
          && [...document.querySelectorAll('.controls .act')].every((e) => e === red || e.scrollWidth <= e.clientWidth + 1)
        long.remove()
        red.style.display = ''
        return inside
      })
      if (fits !== null) { stretched = true; check(fits, `${label}: caben las respuestas con los nombres más largos`) }
    }
    if (!chips && (await page.$('.tells .chip'))) {
      chips = true
      check(await page.evaluate(() => [...document.querySelectorAll('.tells .chip, .mine > .hand button, .controls button')].every((e) => { const r = e.getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight + 1 })) && !(await overflow(page)), `${label}: al contestar también se puede contar, y cabe`)
      await shot(page, `aviso-${label}-contestar`)
    } else if (!told && (await page.$('.badge'))) {
      await page.locator('.controls button', { has: page.locator('.badge') }).click({ timeout: 400 }).catch(() => {})
      const tell = page.locator('.tray .tell').first()
      if (await tell.count()) {
        const text = await tell.locator('strong').textContent()
        await shot(page, `aviso-${label}-hablar`)
        if (await tell.click({ timeout: 400 }).then(() => true, () => false)) {
          told = true
          check((await page.textContent('.bubble.own')) === text, `${label}: lo cuentas en voz alta («${text}»)`)
          await shot(page, `aviso-${label}-dicho`)
        }
      }
    }
    for (const q of ['.hand-end button', '.controls button.act.gold', '.mine > .hand button:enabled', '.controls .act.red:enabled']) {
      if (Math.random() < (q.includes('.hand button') ? 0.03 : 0.1)) { const b = await page.$(q); if (b) await b.click({ timeout: 300 }).catch(() => {}) }
    }
    await page.waitForTimeout(80)
  }
  check(stretched, `${label}: se ha podido medir la fila de respuestas`)
  check(told, `${label}: se cuenta una seña al compañero`)
  if (!chips) console.log(`aviso ${label}: no ha coincidido una apuesta con una seña por contar`)
  await page.context().close()
}

/** Fichas y logros: lo bloqueado, lo que se ve al subir de liga y que una partida rellena la ficha. */
async function achievements(label, viewport) {
  const page = await open(viewport, `logros ${label}`)
  const put = (key, value) => page.evaluate(([k, v]) => localStorage.setItem(`zapiti.v1.${k}`, JSON.stringify(v)), [key, value])
  await page.goto(`${url}#/logros/rivales`)
  await page.waitForSelector('.file')
  check((await page.locator('.file.locked').count()) === 46 && (await page.locator('details.file').count()) === 7, `${label}: en Bronce hay siete fichas abiertas y cuarenta y seis por desbloquear`)
  await put('ranking', { rating: 1180, tier: 'oro-3', best: 'oro-3', streak: 0, bestStreak: 3, matches: [] })
  await put('dossier', { ovidio: { games: 4, won: 2, tells: 5 }, nico: { games: 1, won: 0, tells: 0, said: 1 } })
  await put('feats', { farol: 6, ahorrisi: 0 })
  await page.reload()
  await page.waitForSelector('.file')
  check((await page.locator('.file.locked').count()) === 29, `${label}: en Oro quedan veintinueve`)
  await shot(page, `logros-${label}`)
  await page.locator('details.file', { hasText: 'Ovidio' }).locator('summary').click()
  check((await page.locator('details.file', { hasText: 'Ovidio' }).textContent()).includes('Suele ir de farol'), `${label}: la ficha dice lo aprendido`)
  check((await page.locator('details.file', { hasText: 'Nico' }).locator('dl').textContent()).includes('Esta vai de verdai'), `${label}: la ficha recoge su frase y lo que quiere decir`)
  await page.locator('details.file', { hasText: 'Nico' }).locator('summary').click()
  check((await page.locator('details.file', { hasText: 'Nico' }).textContent()).includes('2 manos más'), `${label}: y cómo averiguar lo que falta`)
  await page.locator('details.file', { hasText: 'Nico' }).scrollIntoViewIfNeeded()
  check(!(await overflow(page)), `${label}: los logros no desbordan`)
  await shot(page, `logros-${label}-fichas`)
  // Con una ficha completa se elige pareja en Inicio.
  await put('dossier', { ovidio: { games: 4, won: 2, tells: 5, said: 1, solo: 1 }, nico: { games: 1, won: 0, tells: 0, said: 1 } })
  await page.goto(`${url}#/`); await page.reload()
  const mate = page.locator('.mate-now')
  await mate.click(); await page.waitForSelector('.mates')
  check((await page.locator('.mates button strong').allTextContents()).join() === 'Quien toque,Ovidio', `${label}: solo se elige de pareja a quien tiene la ficha completa`)
  check((await page.locator('.mates .far').allTextContents()).some((x) => x.includes('Nico') && x.includes('Le faltan')) && (await page.textContent('dialog')).includes('vecinos por conocer'), `${label}: y se ve a quién le falta poco`)
  check((await page.locator('.mates .eye').count()) === 2 && !(await overflow(page)), `${label}: cada compañero enseña su ojo para las señas`)
  await shot(page, `logros-${label}-companeros`)
  await page.locator('.mates button', { hasText: 'Ovidio' }).click()
  check((await mate.textContent()).includes('Ovidio'), `${label}: la pareja elegida queda a la vista`)
  check(!(await overflow(page)), `${label}: elegir pareja no desborda`)
  await mate.scrollIntoViewIfNeeded(); await shot(page, `logros-${label}-pareja`)
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForSelector('.seat.arriba')
  check((await page.textContent('.seat.arriba')).includes('Ovidio'), `${label}: la pareja elegida se sienta enfrente`)
  await put('game', null)
  // Jugadas: niveles, lo que falta, las sorpresas tapadas y el logro que se persigue.
  await put('feats', { farol: 15, cazasenas: 10, 'mano-cara': 3, 'ganar-al-ver': 1 })
  await put('lessons', ['que-es', 'matas', 'orden', 'mano', 'truco', 'senas', 'arrayar', 'al-ver'])
  await page.goto(`${url}#/logros`)
  await page.reload()
  const feat = (name) => page.locator('.feats li', { hasText: name }).first()
  await page.waitForSelector('.feats')
  check((await feat('Farol ganador').textContent()).includes('Nivel máximo') && (await feat('Mano cara').textContent()).includes('3 de 5 partidas para el nivel II'), `${label}: cada jugada dice su nivel y lo que falta`)
  check((await page.locator('.feats li', { hasText: 'Logro sorpresa' }).count()) === 2 && !(await page.textContent('.page')).includes('Tablas a tu favor'), `${label}: las sorpresas no se destapan`)
  check((await feat('Diploma de la mesa').getAttribute('class')) === 'won', `${label}: las lecciones ya hechas dan el diploma`)
  await feat('Mano cara').getByRole('button').click()
  check(!(await overflow(page)), `${label}: las jugadas no desbordan`)
  await page.evaluate(() => scrollTo(0, 0))
  await shot(page, `logros-${label}-jugadas`)
  await page.click('a[href="#/cuaderno"]')
  await page.waitForSelector('.notebook')
  check((await page.locator('.notebook li:not(.locked)').count()) === 3 && (await page.textContent('.notebook')).includes('La boiga'), `${label}: el cuaderno abre una página por liga alcanzada`)
  check(!(await overflow(page)), `${label}: el cuaderno no desborda`)
  await shot(page, `logros-${label}-cuaderno`)
  // Los sellos salen de las victorias; las palabras se aciertan; las leyendas esperan a Diamante.
  await page.locator('.tabs a', { hasText: 'Pueblos' }).click()
  await page.waitForSelector('.village-map')
  check((await page.locator('.stamps li').count()) === 10 && (await page.locator('.stamps li.won').count()) === 1 && (await page.textContent('.stamps .won')).includes('Hoyos'), `${label}: haber ganado a Ovidio pone el sello de Hoyos`)
  check(!(await overflow(page)), `${label}: el mapa no desborda`)
  await shot(page, `logros-${label}-pueblos`)
  await page.locator('.tabs a', { hasText: 'Palabras' }).click()
  await page.locator('.quiz .options button', { hasText: 'Juego' }).click()
  check((await page.locator('.words li').count()) === 1 && (await page.textContent('.quiz')).includes('Apuntada'), `${label}: acertar una palabra la apunta en el cuaderno`)
  await page.locator('.quiz .btn').click()
  await page.locator('.quiz .options button', { hasNotText: 'Lumbre' }).first().click()
  check((await page.locator('.words li').count()) === 1 && (await page.textContent('.quiz')).includes('Volverá'), `${label}: fallar no la apunta ni da la respuesta`)
  check(!(await overflow(page)), `${label}: las palabras no desbordan`)
  await shot(page, `logros-${label}-palabras`)
  await page.locator('.tabs a', { hasText: 'Leyendas' }).click()
  await page.waitForSelector('.legends')
  check((await page.locator('.legends li.locked').count()) === 5 && !(await overflow(page)), `${label}: las leyendas dicen en qué liga se cuentan`)
  await page.goto(`${url}#/logros`)
  await page.click('a[href="#/alacena"]')
  await page.waitForSelector('.cupboard')
  check((await page.locator('.cupboard .won').count()) >= 1 && (await page.locator('.cupboard li').count()) === 53, `${label}: la alacena guarda algo de cada vecino vencido`)
  check(!(await overflow(page)), `${label}: la alacena no desborda`)
  await shot(page, `logros-${label}-alacena`)
  await page.goBack()
  // Familias: el árbol, la historia que cuenta cada pariente, los regalos y la invitación.
  await page.evaluate(() => { const d = { games: 2, won: 1, tells: 3, said: 1, solo: 1 }; localStorage.setItem('zapiti.v1.dossier', JSON.stringify(Object.fromEntries(['vitoria', 'bernabe', 'amparo'].map((id) => [id, d])))); location.hash = '#/familias/olivar' })
  await page.reload()
  await page.waitForSelector('.tree')
  check((await page.locator('.tree .met').count()) === 3 && (await page.locator('.tale p:not(.hint)').count()) === 3, `${label}: el árbol enseña a quien ya conoces y lo que te ha contado`)
  check((await page.locator('.clan .feats li.won').count()) === 1, `${label}: con media familia llega el primer regalo`)
  check(!(await overflow(page)), `${label}: las familias no desbordan`)
  await shot(page, `logros-${label}-familias`)
  check((await page.locator('.families a').count()) === 10, `${label}: todas las familias están a mano`)
  await page.locator('.tree button', { hasText: 'Julián' }).click()
  await page.waitForSelector('.person .facts')
  check((await page.locator('.person .facts .known').count()) === 0 && (await page.locator('.person .facts dt').count()) === 6, `${label}: de quien no conoces se ve cómo descubrirlo`)
  await page.getByRole('dialog').getByRole('button', { name: 'Anterior' }).click()
  check(await appears(page.getByRole('dialog').locator('h2', { hasText: 'Amparo' })) && (await page.locator('.person .facts .known').count()) === 6, `${label}: se pasa de una ficha a otra y se abre lo descubierto`)
  check(!(await overflow(page)), `${label}: la ficha de un pariente no desborda`)
  await shot(page, `logros-${label}-pariente`)
  await page.getByRole('button', { name: 'Cerrar' }).click()
  await page.locator('.families a', { hasText: 'Fragua' }).click()
  check(await appears(page.locator('.clan h2', { hasText: 'Fragua' })), `${label}: se cambia de familia con un toque`)
  await page.getByRole('button', { name: 'Anterior' }).click()
  check(await appears(page.locator('.clan h2', { hasText: 'Quesería' })), `${label}: y se pasa a la de al lado`)
  await page.locator('.families a', { hasText: 'Olivar' }).click()
  await page.locator('.tree button', { hasText: 'Julián' }).click()
  await page.click('a[href="#/invitar/julian"]')
  await page.waitForSelector('.guest')
  check((await page.textContent('.guest')).includes('Julián'), `${label}: se puede invitar a un pariente`)
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('zapiti.v1.game') ?? 'null')?.cast)
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.game')).cast[0])) === 'julian', `${label}: el invitado se sienta de rival`)
  await page.evaluate(() => { location.hash = '#/logros' })
  // Premios: lo ganado se pone con un toque y lo demás no se puede tocar.
  await page.click('.tabs a:last-child')
  const prize = (name) => page.locator('.prizes li', { has: page.locator('strong').getByText(name, { exact: true }) })
  check((await prize('Plata').locator('button').count()) === 0 && (await prize('Plata').textContent()).includes('Mano cara, nivel II'), `${label}: un premio sin ganar dice cómo se consigue`)
  for (const name of ['Noche', 'Bellota', 'Canto de río', 'Farolero mayor']) await prize(name).getByRole('button').click()
  check((await page.locator('.prizes [aria-pressed=true]').count()) === 9, `${label}: se lleva uno de cada`)
  check(!(await overflow(page)), `${label}: los premios no desbordan`)
  await shot(page, `logros-${label}-premios`)
  await page.goto(`${url}#/`)
  check((await page.locator('.invite', { hasText: 'Logros' }).textContent()).includes('Mano cara: 3 de 5'), `${label}: Inicio enseña el logro que se persigue`)
  await page.goto(`${url}#/ranking`)
  check((await page.textContent('.ladder .you')).includes('Farolero mayor'), `${label}: el título sale bajo el nombre`)
  check((await page.textContent('.leagues')).includes('Don Evaristo'), `${label}: el Ranking dice quién aparece en cada liga`)
  await page.context().close()
}

/** Margen para ganar la mano que falta: según las cartas se pierden varias antes, y de 48 finales uno tardó 81 s. */
const LAST_HAND = 300000

/** El final de una partida ganada con la app en A Fala: la frase elegida, el sello, la palabra y el premio. */
async function victory() {
  const page = await open(sizes.movil, 'victoria')
  const put = (key, value) => page.evaluate(([k, v]) => localStorage.setItem(`zapiti.v1.${k}`, JSON.stringify(v)), [key, value])
  const win = { games: 1, won: 1, tells: 0 }
  await put('dossier', { vitoria: win, nico: win })
  await put('words', ['juego', 'lumbre', 'suerte', 'abuelo', 'golondrina', 'vino', 'queso', 'todavia'])
  await put('settings', { language: 'manegu', phrase: 'manegu', pace: 0.65, table3d: false })
  await page.goto(`${url}#/invitar/remedios`); await page.reload()
  await page.locator('.btn.primary').first().click()
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('zapiti.v1.game') ?? 'null')?.state)
  // A un chino de ganar la chica.
  await page.evaluate(() => { const g = JSON.parse(localStorage.getItem('zapiti.v1.game')); g.state.scores = [29, 0]; localStorage.setItem('zapiti.v1.game', JSON.stringify(g)) })
  await page.reload()
  for (const end = Date.now() + LAST_HAND; Date.now() < end && !(await page.locator('.news').count()); await page.waitForTimeout(120)) {
    for (const q of ['.status-row .chip', '.controls button.act.gold', '.mine > .hand button:enabled']) await page.locator(q).first().click({ timeout: 200 }).catch(() => {})
  }
  const news = await page.textContent('.news').catch(() => '')
  check(news.includes('Hoyos') && news.includes('mintira') && news.includes('hojas de olivo'), 'victoria: se avisa del sello, de la palabra y de la celebración ganada')
  check((await page.textContent('.bubble.own').catch(() => '')) === 'Hoixhi gañamus nos', 'victoria: dices la frase elegida')
  check(!(await overflow(page)), 'victoria: el final no desborda')
  await shot(page, 'victoria')
  await page.context().close()
}

/** El mercado: cobrar sin buscarlo, ahorrar, comprar, ponérselo y verlo puesto. */
async function market(label, viewport) {
  const page = await open(viewport, `mercado ${label}`)
  const put = (key, value) => page.evaluate(([k, v]) => localStorage.setItem(`zapiti.v1.${k}`, JSON.stringify(v)), [key, value])
  const saved = (key) => page.evaluate((k) => JSON.parse(localStorage.getItem(`zapiti.v1.${k}`) ?? 'null'), key)
  const funds = async () => Number((await page.getAttribute('.purse', 'aria-label')).replace(/\D/g, ''))
  // Un jugador de antes de que hubiera mercado, ya en Bronce I: cobra lo suyo al abrir.
  await put('ranking', { rating: 910, best: 'bronce-1', matches: [] })
  await page.reload()
  check(await appears(page.locator('.pay-notice', { hasText: '+60' })), `${label}: al abrir se cobran las ligas ya alcanzadas`)
  await shot(page, `mercado-${label}-cobro`)
  await page.reload()
  await page.click('a[href="#/mercado"]')
  await page.waitForSelector('.stalls')
  check((await funds()) === 60 && !(await page.locator('.pay-notice p').count()), `${label}: y no se cobran dos veces`)
  await page.click('a[href="#/mercado/ropa"]')
  await page.locator('.goods button', { hasText: 'Chaleco de gala' }).click()
  check((await page.textContent('.sheet .price')).includes('Oro') && !(await page.getByRole('button', { name: 'Comprar' }).count()), `${label}: lo de otra liga se enseña, pero no se vende`)
  await page.getByRole('button', { name: 'Ahorrar para esto' }).click()
  check(!(await overflow(page)), `${label}: el artículo de cerca no desborda`)
  await shot(page, `mercado-${label}-ahorrar`)
  await page.goto(`${url}#/mercado`)
  check(await appears(page.locator('.wish', { hasText: 'Chaleco de gala' })), `${label}: la plaza recuerda para qué ahorras`)
  await page.goto(`${url}#/mercado/forja`)
  await page.locator('.goods button', { hasText: /^Jara/ }).click()
  await page.locator('dialog .strip').getByRole('button', { name: 'Trucha' }).click()
  await shot(page, `mercado-${label}-tira`)
  check(await appears(page.locator('dialog h2', { hasText: 'Trucha' })) && !(await overflow(page)), `${label}: sin cerrar se pasa a otro artículo del puesto`)
  await page.getByRole('button', { name: 'Comprar' }).click()
  await page.getByRole('button', { name: 'Ponérmelo' }).click()
  check((await saved('settings')).emblem === 'trucha' && Object.keys((await saved('purse')).bought).join() === 'emblem/trucha', `${label}: con lo de dos divisiones se compra un emblema y se pone`)
  await shot(page, `mercado-${label}-comprado`)
  await page.goto(`${url}#/mercado`)
  await page.waitForSelector('.stalls')
  check((await funds()) === 0, `${label}: y se descuenta`)
  await page.click('.purse')
  check((await page.locator('.ways a').count()) === 5 && !(await overflow(page)), `${label}: la bolsa dice cómo ganar más`)
  await shot(page, `mercado-${label}-bolsa`)
  await page.goto(`${url}#/perfil`)
  check(await appears(page.locator('.emblem').first()), `${label}: el emblema se ve en el perfil`)
  await shot(page, `mercado-${label}-perfil`)
  // Quien compró un atuendo entero cuando se vendían lo conserva, y sus prendas ya son suyas.
  await put('purse', { ...(await saved('purse')), bought: { 'outfit/herrero': 450 } }); await put('settings', { ...(await saved('settings')), outfit: 'herrero' }); await put('profile', { avatar: 'ovidio', framed: [], looks: {} }); await page.reload()
  check(await appears(page.locator('.clothes', { hasText: 'Herrero' })), `${label}: un atuendo comprado antes sigue puesto`)
  await page.goto(`${url}#/mercado/sombreros`)
  check((await page.locator('.goods button.have').allTextContents()).join().includes('Gorra de fragua'), `${label}: y sus prendas ya son suyas`)
  await page.context().close()
}

/** Pasear por el mercado en 3D: la plaza, los puestos, lo que se coge y el camino de vuelta con el botón del teléfono. */
async function stroll(label, viewport) {
  const page = await open(viewport, `paseo ${label}`, 'es-ES', { flat: false }), at = async (hash) => page.waitForFunction((h) => location.hash === h, hash, { timeout: 5000 }).then(() => true, () => false)
  const paseo = (f) => page.evaluate(`(${f})(window.zapitiPaseo)`), { width, height } = viewport
  page.setDefaultTimeout(30000)
  await page.click('a[href="#/mercado"]')
  await page.waitForSelector('.plaza.lista', { timeout: 60000 })
  check((await page.locator('.sign').count()) === 6 && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label}: la plaza se abre con sus seis puestos`)
  await shot(page, `paseo-${label}-plaza`)
  const start = await paseo((p) => p.s)
  const slide = async (from, to) => { await page.mouse.move(width * from, height * .6); await page.mouse.down(); await page.mouse.move(width * to, height * .6, { steps: 4 }); await page.mouse.up() }
  await slide(.8, .2)
  check((await paseo((p) => p.s)) > start + .3 && await at('#/mercado'), `${label}: deslizando se anda por la plaza`)
  await slide(.2, .8); await slide(.2, .8); await page.waitForTimeout(3000)
  // Se toca el toldo, no el rótulo.
  const sign = await page.getByRole('button', { name: 'Sombreros y gorras' }).boundingBox()
  await page.mouse.click(Math.min(width - 10, Math.max(10, sign.x + sign.width / 2)), sign.y + sign.height + 12)
  check(await at('#/mercado/sombreros') && await appears(page.locator('.plaza-says span')), `${label}: al acercarse, el tendero saluda`)
  await page.getByRole('button', { name: 'Puesto siguiente' }).click(); await at('#/mercado/ropa'); await page.getByRole('button', { name: 'Puesto siguiente' }).click()
  check(await at('#/mercado/forja'), `${label}: se pasa de un puesto al de al lado`)
  await page.waitForTimeout(4000)
  check((await page.locator('.ticket:not(.fuera)').count()) === 15 && await page.evaluate(() => [...document.querySelectorAll('.ticket > span')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight })), `${label}: todo lo del puesto se ve, con su precio`)
  await shot(page, `paseo-${label}-puesto`)
  // Se toca el artículo, no un botón: lo que recibe el dedo es su etiqueta, pegada a él.
  await page.getByRole('button', { name: /^Trucha/ }).click()
  check(await at('#/mercado/forja/emblem-trucha') && await appears(page.locator('.spoken')), `${label}: se coge del mostrador y el tendero lo comenta`)
  await page.waitForTimeout(1500)
  const before = await paseo((p) => p.giro.y)
  await page.mouse.move(width * .3, height * .35); await page.mouse.down(); await page.mouse.move(width * .45, height * .35, { steps: 3 }); await page.mouse.up()
  check((await paseo((p) => p.giro.y)) !== before, `${label}: lo que se tiene en la mano se gira`)
  // De un artículo a otro sin volver al mostrador. El gesto lleva su hora puesta: aquí los cuadros van despacio y, si no, no sería rápido.
  await page.getByRole('button', { name: 'Artículo siguiente' }).click(); const after = await at('#/mercado/forja/emblem-abeja')
  await page.keyboard.press('ArrowLeft'); const back = await at('#/mercado/forja/emblem-trucha')
  check(after && back, `${label}: con las flechas se pasa al de al lado`)
  const cdp = await page.context().newCDPSession(page), now = Date.now() / 1000, finger = (type, x, ms) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: width * x, y: height * .35 }], timestamp: now + ms / 1000 })
  await Promise.all([finger('touchStart', .4, 0), finger('touchMove', .3, 40), finger('touchMove', .15, 80), finger('touchEnd', 0, 100)])
  check(await at('#/mercado/forja/emblem-abeja'), `${label}: y con un gesto rápido del dedo`)
  await page.locator('.strip').getByRole('button', { name: 'Estrella' }).click()
  check(await at('#/mercado/forja/emblem-estrella') && await page.evaluate(() => { const ul = document.querySelector('.strip'); return ul.scrollWidth > ul.clientWidth }), `${label}: y con la tira de productos`)
  await page.locator('.strip').getByRole('button', { name: 'Trucha' }).click(); await at('#/mercado/forja/emblem-trucha')
  await page.getByRole('button', { name: 'Comprar' }).click()
  await page.getByRole('button', { name: 'Ponérmelo' }).click()
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.settings')).emblem === 'trucha'), `${label}: se compra y se pone sin salir de la plaza`)
  await shot(page, `paseo-${label}-en-la-mano`)
  // Una prenda se prueba con lo demás y de cuerpo entero.
  await page.goBack(); await at('#/mercado/forja'); await page.goto(`${url}#/mercado/percha/trousers-refajo`)
  const tried = await page.waitForFunction(() => window.zapitiPaseo?.mano?.id === 'trousers/refajo' && window.zapitiPaseo.mano.k === 1, null, { timeout: 30000 }).then(() => true, () => false)
  check(tried, `${label}: una prenda se prueba puesta`); await page.waitForTimeout(600); await shot(page, `paseo-${label}-prenda`)
  await page.goBack(); await at('#/mercado/forja'); await page.getByRole('button', { name: /^Trucha/ }).click(); await at('#/mercado/forja/emblem-trucha')
  await page.goBack(); const stall = await at('#/mercado/forja')
  await page.goBack(); const square = await at('#/mercado')
  check(stall && square, `${label}: atrás deja el artículo y luego se aparta del puesto`)
  await page.getByRole('button', { name: 'Ver en lista' }).click()
  check(await appears(page.locator('.stalls')), `${label}: se puede ver en lista`)
  await page.getByRole('button', { name: 'Pasear por la plaza' }).click()
  check(await appears(page.locator('.plaza')), `${label}: y volver a pasear`)
  await page.context().close()
}

/** La gira: qué está abierto, quién se sienta, lo que se gana y cómo se acaba. */
async function tour(label, viewport) {
  const page = await open(viewport, `gira ${label}`)
  const put = (key, value) => page.evaluate(([k, v]) => localStorage.setItem(`zapiti.v1.${k}`, JSON.stringify(v)), [key, value])
  const saved = (key) => page.evaluate((k) => JSON.parse(localStorage.getItem(`zapiti.v1.${k}`) ?? 'null'), key)
  /** Deja la partida a punto de ganarse y la acaba. */
  const finish = async (change) => {
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('zapiti.v1.game') ?? 'null')?.log?.length)
    const g = await saved('game')
    await put('game', { ...g, log: [], state: { ...g.state, ...change } }); await page.reload()
    for (const end = Date.now() + LAST_HAND; Date.now() < end && !(await page.locator('.news').count()); await page.waitForTimeout(80)) {
      for (const q of ['.status-row .chip', '.controls button.act.gold', '.mine > .hand button:enabled']) await page.locator(q).first().click({ timeout: 150 }).catch(() => {})
    }
  }
  await put('settings', { pace: 0.5, table3d: false, testing: false })
  await page.reload()
  await page.click('a[href="#/gira"]')
  await page.waitForSelector('.stop')
  check((await page.textContent('.stop h2')) === 'Robledillo de Gata' && (await page.locator('.tables button').count()) === 1, `${label}: la gira empieza en Robledillo y los mayores esperan`)
  check(!(await overflow(page)), `${label}: la gira no desborda`)
  await shot(page, `gira-${label}`)
  await page.locator('.stops a', { hasText: 'Hoyos' }).click()
  check(await appears(page.locator('.stop .shut')) && !(await page.locator('.tables').count()), `${label}: un pueblo lejano dice cuál hay que completar antes`)
  await page.goto(`${url}#/gira`)
  await page.locator('.tables button').first().click()
  check(await appears(page.locator('.bubble', { hasText: 'Despacio, que así muele el molino' })), `${label}: te reciben con el dicho del pueblo`)
  check((await page.textContent('.brief')).includes('Robledillo de Gata'), `${label}: la mesa dice en qué parada estás`)
  await shot(page, `gira-${label}-mesa`)
  const { cast } = await saved('game')
  check([cast[0], cast[2]].every((id) => ['amparo', 'julian', 'ines', 'tome'].includes(id)), `${label}: los rivales son de la familia del pueblo`)
  await finish({ handNumber: 4, scores: [26, 0] })
  check(((await page.textContent('.news').catch(() => '')) ?? '').includes('te esperan los mayores') && !(await overflow(page)), `${label}: al ganar se abre la mesa de los mayores`)
  check(Object.keys(await saved('dossier')).sort().join() === [cast[0], cast[2]].sort().join(), `${label}: quien aún no ha llegado a tu liga también entra en tus fichas`)
  await page.click('.controls a.gold')
  await page.waitForSelector('.tables')
  check((await page.locator('.tables button').count()) === 2, `${label}: y se vuelve a la gira`)
  // La última mesa del último pueblo, lejos de la liga del jugador.
  await put('tour', Object.fromEntries(['olivar', 'botica', 'fragua', 'camposanto', 'huerta', 'queseria', 'corral', 'dehesa', 'monte', 'colmenar'].map((id, i) => [id, i < 9 ? 2 : 1])))
  await page.reload()
  await page.waitForSelector('.stop')
  check((await page.textContent('.stop h2')) === 'Valverde del Fresno', `${label}: se abre por el pueblo que toca`)
  await page.locator('.tables button.primary').click()
  await finish({ scores: [29, 0] })
  const news = await page.textContent('.news').catch(() => '')
  check(news.includes('Has recorrido los diez pueblos') && news.includes('A millol mel é a nosa') && news.includes('Camino'), `${label}: al acabar la gira llegan el dicho y el tapete`)
  check(!(await overflow(page)), `${label}: el final de la gira no desborda`)
  await shot(page, `gira-${label}-final`)
  check(!(await saved('places'))?.['campanario-sanjuan'], `${label}: ganar en la gira no abre antes de tiempo un escenario`)
  await page.context().close()
}

/** Señas mantenidas, cartas arrastradas y respuesta del compañero. */
/** El perfil cuenta lo jugado, también un abandono recién hecho, y recuerda lo que se elige enseñar. */
async function profile(label, viewport) {
  const page = await open(viewport, `perfil ${label}`)
  const match = (i, won) => ({ at: `2026-12-${10 + i}T10:00:00Z`, skill: 'aprendiz', won, chicas: [won ? 1 : 0, won ? 0 : 1], delta: won ? 12 : -12, rating: 860 - i * 5 })
  await page.evaluate((matches) => {
    const put = (k, v) => localStorage.setItem(`zapiti.v1.${k}`, JSON.stringify(v))
    put('ranking', { rating: 830, matches }); put('feats', { farol: 6, 'mano-cara': 1, ahorrisi: 0 })
  }, [match(0, false), match(1, true), match(2, true), match(3, false)])
  await page.goto(`${url}#/perfil`); await page.reload()
  const results = async () => (await page.locator('.results').textContent()).replace(/\s+/g, ' ')
  check(/50 ?%/.test(await results()) && (await results()).includes('Abandonadas0'), `${label}: un ranking anterior ya trae su porcentaje`)
  await page.goto(`${url}#/`)
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click(); await page.waitForSelector('.score')
  await page.goto(`${url}#/`)
  await page.getByRole('button', { name: 'Abandonar' }).click(); await page.locator('dialog').getByRole('button', { name: 'Abandonar' }).click()
  await page.getByRole('link', { name: 'Tu perfil' }).click(); await page.waitForSelector('.results')
  check(/40 ?%/.test(await results()) && (await results()).includes('Perdidas2Abandonadas1'), `${label}: el abandono se cuenta aparte y baja el porcentaje`)
  await page.getByRole('button', { name: 'Elige tu personaje' }).click()
  await page.locator('dialog input').fill('Asier'); await page.locator('.faces button', { hasText: 'Ovidio' }).click()
  check(!(await overflow(page)), `${label}: elegir personaje cabe`); await shot(page, `perfil-${label}-personaje`)
  await page.getByRole('button', { name: 'Cerrar' }).click()
  await page.getByRole('button', { name: 'Enmarcar un logro' }).first().click()
  check((await page.locator('.choices li').count()) === 2, `${label}: solo se enmarca lo conseguido`)
  await page.locator('.choices button', { hasText: 'Farol ganador' }).click()
  await page.reload(); await page.waitForSelector('.wall')
  check((await page.locator('.wall .won').textContent()).includes('Farol ganador') && (await page.textContent('.me-card')).includes('Asier') && (await page.locator('.me-card .portrait').count()) === 1, `${label}: el perfil se recuerda`)
  check(!(await overflow(page)), `${label}: el perfil cabe`)
  await page.screenshot({ path: `${SHOTS}/perfil-${label}.png`, fullPage: true })
  await page.goto(`${url}#/`); check((await page.locator('.hero .me .portrait').count()) === 1, `${label}: Inicio enseña tu personaje`)
  await shot(page, `perfil-${label}-inicio`)
  // Un atuendo: se prueba en 3D, se queda puesto y la foto se guarda.
  const settings = async (change) => { await page.evaluate((c) => { const k = 'zapiti.v1.settings'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), ...c })) }, change); await page.reload() }
  await page.goto(`${url}#/perfil`); await settings({ table3d: true, testing: true })
  await page.getByRole('button', { name: 'Aspecto' }).click(); await page.waitForSelector('.figura[data-lista="ovidio"]', { timeout: 30000 })
  const plain = await page.locator('.me-card > .frame .portrait').getAttribute('src')
  await page.locator('dialog .prizes button', { hasText: 'Pastor' }).click(); await page.waitForSelector('.figura[data-lista="ovidio outfit-pastor"]', { timeout: 30000 })
  await page.waitForFunction((src) => document.querySelector('.me-card > .frame .portrait').getAttribute('src') !== src, plain, { timeout: 30000 })
  check((await page.locator('dialog .prizes li').count()) === 11, `${label}: el vestuario enseña los atuendos y su ropa`)
  // Una prenda suelta se suma a lo que lleva, y se ve de cuerpo entero.
  const kind = (name) => page.locator('dialog .kinds').getByRole('button', { name }).click()
  await kind('Sombreros'); await page.locator('dialog .prizes button', { hasText: 'Chistera' }).click(); await page.waitForSelector('.figura[data-lista="ovidio outfit-pastor hat-alcalde"]', { timeout: 30000 })
  check((await page.locator('dialog .prizes li').count()) === 19, `${label}: los sombreros de los atuendos también van sueltos`); await shot(page, `perfil-${label}-sombreros`)
  await page.waitForSelector('.whole[src^="data:"]', { state: 'attached', timeout: 30000 })
  check((await page.textContent('.clothes')).includes('Chistera') && (await page.textContent('.clothes')).includes('Pastor'), `${label}: el perfil dice lo que llevas puesto`)
  await kind('Atuendos'); await page.locator('dialog .prizes button', { hasText: 'Pastor' }).click(); await page.waitForSelector('.figura[data-lista="ovidio outfit-pastor"]', { timeout: 30000 })
  check(!(await overflow(page)), `${label}: el vestuario cabe`); await shot(page, `perfil-${label}-vestuario`)
  // Sus rasgos: se ven encima del atuendo y se recuerdan.
  const trait = async (tab, group, name) => { await page.getByRole('tab', { name: tab }).click(); await page.getByRole('group', { name: group, exact: true }).getByRole('button', { name, exact: true }).click() }
  for (const choice of [['Cara', 'Piel', 'Morena'], ['Pelo', 'Peinado', 'Rizado'], ['Pelo', 'Color del pelo', 'Pelirrojo'], ['Nariz y boca', 'Barba y bigote', 'Barba'], ['Ojos', 'Gafas', 'Redondas']]) await trait(...choice)
  await page.waitForSelector('.figura[data-lista="ovidio morena rizado pelirrojo barba redondas"]', { timeout: 30000 })
  await page.waitForFunction(() => (localStorage.getItem('zapiti.v1.portrait') ?? '').includes('redondas'), null, { timeout: 30000 })
  check(!(await overflow(page)), `${label}: los rasgos caben`); await shot(page, `perfil-${label}-rasgos`)
  await page.getByRole('button', { name: 'Cerrar' }).click()
  await page.goto(`${url}#/`); await page.reload(); await page.waitForSelector('.hero .me .portrait')
  check((await page.locator('.hero .me .portrait').getAttribute('src')).startsWith('data:') && !(await page.evaluate(() => performance.getEntriesByType('resource').some((r) => /retrato-|jugador-/.test(r.name) && r.name.endsWith('.js')))), `${label}: Inicio lo enseña con su atuendo, sin cargar la escena`)
  await shot(page, `perfil-${label}-inicio-atuendo`)
  // Un personaje creado desde cero, que no borra lo que se le cambió al vecino.
  await page.goto(`${url}#/perfil`); await page.reload()
  await page.getByRole('button', { name: 'Editar' }).click(); await shot(page, `perfil-${label}-crear`)
  await page.getByRole('button', { name: 'Crear mi personaje' }).click()
  await page.waitForSelector('.figura[data-lista^="propio "]', { timeout: 30000 })
  for (const choice of [['Cara', 'Forma de la cara', 'Redonda'], ['Ojos', 'Cejas', 'Pobladas'], ['Ojos', 'Color de los ojos', 'Verdes'], ['Nariz y boca', 'Nariz', 'Aguileña'], ['Pelo', 'Peinado', 'Dos trenzas']]) { await trait(...choice); check(!(await overflow(page)), `${label}: «${choice[0]}» cabe`); await shot(page, `perfil-${label}-crear-${choice[2]}`) }
  await page.waitForFunction(() => /redonda.*verde.*pobladas.*aguilena.*trenzas/.test(document.querySelector('.figura').dataset.lista), null, { timeout: 30000 })
  // Mientras se cambia la cara va sin sombrero, pero el atuendo sigue puesto.
  const mine = () => page.evaluate(() => JSON.parse(localStorage.getItem('zapiti.v1.profile')).looks)
  const looks = await mine()
  check(looks.propio.face === 'redonda' && looks.propio.hair === 'trenzas' && looks.ovidio.hair === 'rizado', `${label}: el personaje propio se guarda aparte del vecino`)
  await page.getByRole('button', { name: 'Al azar' }).click(); await page.getByRole('button', { name: 'Al azar' }).click()
  await page.getByRole('button', { name: 'Deshacer' }).click()
  const same = (o) => JSON.stringify(Object.entries(o).sort())
  check(same((await mine()).propio) === same(looks.propio), `${label}: deshacer devuelve la cara de antes de pedir otra al azar`)
  await page.waitForFunction(() => (localStorage.getItem('zapiti.v1.portrait') ?? '').includes('aguilena'), null, { timeout: 30000 })
  await page.getByRole('button', { name: 'Cerrar' }).click(); await page.reload(); await page.waitForSelector('.me-card .portrait[src^="data:"]')
  await shot(page, `perfil-${label}-propio`)
  // Sin el modo de prueba, lo que no se ha ganado no se lleva puesto.
  await page.goto(`${url}#/logros/premios`); await settings({ testing: false }); await page.waitForSelector('.prizes')
  check((await page.locator('.prizes').first().locator('button').count()) === 1, `${label}: los atuendos sin ganar dicen cómo se consiguen`)
  await shot(page, `perfil-${label}-atuendos`)
  await page.context().close()
}

/** El modo de prueba lo enseña todo y, al quitarlo, vuelve lo de verdad. */
async function testing() {
  const page = await open(sizes.pequeno, 'prueba')
  const visit = async (hash) => { await page.evaluate((h) => { location.hash = h }, hash); await page.waitForTimeout(150) }
  const turn = async (value) => { await visit('#/ajustes'); await page.getByRole('group', { name: 'Modo de prueba' }).getByRole('button', { name: value }).click() }
  const look = async () => {
    await visit('#/familias/camposanto'); await page.waitForSelector('.clan')
    const unmet = await page.locator('.olive .unmet, .families .unmet').count()
    await visit('#/logros/rivales'); const files = await page.locator('.file.locked').count()
    await visit('#/logros/premios'); await page.waitForSelector('.prizes'); const prizes = await page.locator('.prizes li > div:not(.won)').count()
    await visit('#/cuaderno/leyendas'); await page.waitForSelector('.notebook, .stamps, .page li'); const pages = await page.locator('.page li.locked').count()
    await visit('#/'); return { unmet, files, prizes, pages, mates: await page.locator('.mate-now').count() }
  }
  await turn('Sí')
  const all = await look()
  check(!all.unmet && !all.files && !all.prizes && !all.pages && all.mates === 1, `prueba: se ve todo ${JSON.stringify(all)}`)
  const sierra = async () => { await visit('#/'); return page.locator('.hero-cards image[href*="espada-s-"]').count() }
  check(!(await sierra()), 'prueba: de serie se juega con la baraja normal')
  await visit('#/logros/premios'); await page.getByRole('button', { name: /^Baraja de la Sierra/ }).click(); await shot(page, 'prueba-baraja')
  check((await sierra()) === 1, 'prueba: la baraja de la Sierra se elige en Premios')
  await visit('#/familias/camposanto'); check(!(await overflow(page)), 'prueba: el árbol abierto cabe'); await shot(page, 'prueba-familia')
  await turn('No')
  const real = await look()
  check(real.unmet && real.files && real.prizes && real.pages && !real.mates, `prueba: sin él vuelve a estar cerrado ${JSON.stringify(real)}`)
  await page.context().close()
}

async function gestures() {
  const page = await open(sizes.movil, 'gestos')
  // Todo sonido que empieza tiene que tener su final: nada se queda sonando de fondo.
  await page.addInitScript(() => {
    const { start, stop } = AudioScheduledSourceNode.prototype
    window.sonando = new Set(); window.sonidos = 0
    AudioScheduledSourceNode.prototype.start = function (...a) { window.sonando.add(this); window.sonidos++; return start.apply(this, a) }
    AudioScheduledSourceNode.prototype.stop = function (...a) { window.sonando.delete(this); return stop.apply(this, a) }
    // El de los archivos de sonido tiene su propio `start`.
    const buffer = AudioBufferSourceNode.prototype, own = buffer.start
    buffer.start = function (...a) { window.sonando.add(this); window.sonidos++; return own.apply(this, a) }
  })
  await page.reload()
  await page.getByRole('radio', { name: /Maestro/ }).click()
  await page.getByRole('button', { name: 'Rápida' }).click()
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.click('.seat.arriba .face')
  await page.waitForFunction(() => document.querySelector('.seat.arriba .caption')?.textContent === 'Te mira', null, { timeout: 20000 })
  await page.getByRole('button', { name: 'Seña', exact: true }).click()
  const sena = await page.locator('.tray.senas button').first().boundingBox()
  await page.mouse.move(sena.x + 20, sena.y + 20)
  await page.mouse.down()
  await page.waitForTimeout(1500)
  check((await page.textContent('.status')).includes('Haces la seña'), 'gestos: la seña dura mientras se mantiene')
  await shot(page, 'gestos-sena')
  await page.mouse.up()
  const reply = await page.waitForSelector('.status.vista, .status.perdida', { timeout: 6000 }).catch(() => null)
  check(!!reply, 'gestos: tu compañero confirma si ha visto la seña')
  await shot(page, 'gestos-confirma')
  const card = page.locator('.mine > .hand button:enabled').first()
  for (const end = Date.now() + 40000; Date.now() < end && !(await card.isVisible()); await page.waitForTimeout(150)) await page.locator('.status-row .chip, .hand-end .gold, .controls .act.gold').first().click({ timeout: 300 }).catch(() => {})
  const count = () => page.locator('.mine > .hand button').count()
  const before = await count()
  const box = await card.boundingBox()
  const drag = async (dy) => { await page.mouse.move(box.x + 30, box.y + 60); await page.mouse.down(); for (let i = 1; i <= 5; i++) { await page.mouse.move(box.x + 30, box.y + 60 - (dy * i) / 5); await page.waitForTimeout(40) } }
  await drag(15); await page.waitForTimeout(200); await page.mouse.up()
  check((await count()) === before, 'gestos: arrastrar poco devuelve la carta a la mano')
  await drag(160); await shot(page, 'gestos-arrastre'); await page.mouse.up()
  const played = await page.waitForFunction((n) => document.querySelectorAll('.mine > .hand button').length === n, before - 1, { timeout: 5000 }).then(() => true, () => false)
  check(played, 'gestos: arrastrar hacia la mesa echa la carta')
  await page.waitForTimeout(400)
  check(await page.evaluate(() => window.sonidos > 0 && window.sonando.size === 0), 'gestos: suenan las acciones y nada queda sonando de fondo')
  await page.context().close()
}

/** Frases, gestos y convites desde Hablar: caben, se ven y te contestan. */
async function expressions(label, viewport) {
  const page = await open(viewport, `expresiones ${label}`)
  await page.getByRole('button', { name: 'Sentarse a la mesa' }).click()
  await page.waitForSelector('.mine > .hand button')
  await page.evaluate(() => new MutationObserver(() => { window.contestan ||= !!document.querySelector('.seat[data-express]') }).observe(document.body, { subtree: true, childList: true, attributes: true }))
  const fits = () => page.evaluate(() => [...document.querySelectorAll('.tray.talk, .talk-tabs button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }))
  // Si un rival apuesta o acaba la mano, hay que contestar o seguir: entonces no se puede hablar.
  const pending = page.locator('.hand-end .gold, .controls button.act.gold').first(), own = page.locator('.bubble.own')
  for (const [tab, name, id] of [['Frases', '¡Vamos allá!', 'animo'], ['Gestos', 'Saludo', 'saludo'], ['Convidar', 'Aceitunas', 'aceitunas']]) {
    const choice = page.locator('.tray.talk').getByRole('button', { name, exact: true })
    let cabe = null, said = false
    for (const end = Date.now() + 40000; Date.now() < end && !said; await page.waitForTimeout(200)) {
      if (!(await page.$('.tray.talk'))) { await page.getByRole('button', { name: 'Hablar', exact: true }).click({ timeout: 800 }).catch(() => pending.click({ timeout: 800 }).catch(() => {})); continue }
      await page.getByRole('button', { name: tab, exact: true }).click({ timeout: 800 }).catch(() => {})
      if (!(await choice.isVisible())) continue
      if (cabe === null) { cabe = (await fits()) && !(await overflow(page)); await shot(page, `${label}-expresiones-${id}`) }
      said = await choice.click({ timeout: 800 }).then(() => own.waitFor({ timeout: 2000 })).then(() => true, () => false)
    }
    check(cabe, `${label}: el panel de ${tab} cabe`)
    check(said, `${label}: «${name}» se ve en la mesa`)
  }
  // No contestan siempre: con que alguien lo haga a una de las tres, basta.
  check(await page.waitForFunction(() => window.contestan, null, { timeout: 5000 }).then(() => true, () => false), `${label}: alguien te contesta`)
  await page.context().close()
}

const sizes = { movil: { width: 390, height: 844 }, escritorio: { width: 1280, height: 800 }, pequeno: { width: 320, height: 568 }, horizontal: { width: 740, height: 360 } }
const suites = {
  'repaso-idiomas': reviewLanguages, 'repaso-movil': () => review('movil', sizes.movil), 'repaso-pequeno': () => review('pequeno', sizes.pequeno), 'repaso-escritorio': () => review('escritorio', sizes.escritorio), 'repaso-estrecho': () => review('estrecho', { width: 360, height: 800 }),
  actualiza: updates, escena: scene, lecciones: lessons, paginas: pages, idiomas: languages, anotador: scorebook, ligas: leagues,
  'mesa-movil': () => game('movil', sizes.movil), 'mesa-escritorio': () => game('escritorio', sizes.escritorio), 'mesa-pequeno': () => game('pequeno', sizes.pequeno),
  'mesa-horizontal': () => game('horizontal', sizes.horizontal), 'rapida-horizontal': () => quick('horizontal', sizes.horizontal), 'repaso-horizontal': () => review('horizontal', sizes.horizontal),
  'aviso-movil': () => telling('movil', sizes.movil), 'aviso-pequeno': () => telling('pequeno', sizes.pequeno),
  'logros-movil': () => achievements('movil', sizes.movil), 'logros-pequeno': () => achievements('pequeno', sizes.pequeno),
  'perfil-movil': () => profile('movil', sizes.movil), 'perfil-pequeno': () => profile('pequeno', sizes.pequeno),
  'expresiones-movil': () => expressions('movil', sizes.movil), 'expresiones-pequeno': () => expressions('pequeno', sizes.pequeno),
  'mercado-movil': () => market('movil', sizes.movil), 'mercado-pequeno': () => market('pequeno', sizes.pequeno),
  'paseo-movil': () => stroll('movil', sizes.movil), 'paseo-horizontal': () => stroll('horizontal', sizes.horizontal),
  'gira-movil': () => tour('movil', sizes.movil), 'gira-pequeno': () => tour('pequeno', sizes.pequeno),
  guardado: oldSaves, prueba: testing, gestos: gestures, victoria: victory, 'reto-movil': () => daily('movil', sizes.movil), 'reto-pequeno': () => daily('pequeno', sizes.pequeno),
  'guiada-movil': () => guided('movil', sizes.movil), 'guiada-pequeno': () => guided('pequeno', sizes.pequeno),
  'rapida-movil': () => quick('movil', sizes.movil), 'rapida-pequeno': () => quick('pequeno', sizes.pequeno),
}
// `npm run e2e -- idiomas repaso` recorre solo las partes que empiezan así.
const chosen = process.argv.slice(2)
// Con todas a la vez un equipo pequeño se satura y fallan las que van contra reloj.
const TOGETHER = 6
const run = async (names) => {
  const queue = names.filter((name) => !chosen.length || chosen.some((c) => name.startsWith(c)))
  const worker = async () => { for (let name = queue.shift(); name; name = queue.shift()) await suites[name]() }
  await Promise.all(Array.from({ length: TOGETHER }, worker))
}
// Las partidas van contra reloj: los idiomas esperan para no quitarles CPU.
await run(Object.keys(suites).filter((name) => !['idiomas', 'escena', 'actualiza'].includes(name) && !name.startsWith('paseo')))
// Descarga la app entera varias veces con plazo: junto a las partidas no le daba tiempo.
await run(['actualiza'])
await run(['idiomas'])
await run(['escena'])
await run(['paseo-movil'])
await run(['paseo-horizontal'])
await browser.close()
await server.close()
if (errors.length) { console.error('\nFallos:\n' + [...new Set(errors)].join('\n')); process.exit(1) }
