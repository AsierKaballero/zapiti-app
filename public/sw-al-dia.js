/* Lo carga sw.js (ver vite.config.ts). Al abrir la app con conexión enseña la
   versión publicada, sin esperar a que se descargue entera para usarla sin red. */
const PLAZO = 4000

async function publicada(request) {
  const response = await fetch(request.url, { cache: 'no-cache' })
  if (!response.ok || response.redirected) throw new Error('sin respuesta válida')
  // Solo sirve si también llegan su código y sus estilos: así nunca queda en blanco.
  const html = await response.clone().text()
  const files = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => new URL(m[1], self.registration.scope).href)
  if (!files.length) throw new Error('no es la app')
  await Promise.all(files.map(async (file) => {
    if (await caches.match(file)) return
    const asset = await fetch(file)
    if (!asset.ok) throw new Error(file)
    await asset.blob()
  }))
  return response
}

const guardada = () => caches.match(new URL('index.html', self.registration.scope).href, { ignoreSearch: true })

async function abrir(request) {
  const red = publicada(request)
  red.catch(() => undefined)
  const plazo = new Promise((_, reject) => { setTimeout(() => reject(new Error('red lenta')), PLAZO) })
  try { return await Promise.race([red, plazo]) } catch { return (await guardada()) ?? fetch(request) }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const path = new URL(request.url).pathname
  const home = new URL(self.registration.scope).pathname
  if (request.mode !== 'navigate' || (path !== home && path !== `${home}index.html`)) return
  event.stopImmediatePropagation() // Que no responda también la copia guardada.
  event.respondWith(abrir(request))
})

/* Las versiones de la app hasta el 31-12-2026 no saben recargarse solas en todos
   los casos. Las que no contestan son de esas: se recargan desde aquí. Van a
   la pantalla de inicio (con la misma dirección y «#» no se recargaría); la
   partida en curso está guardada y se puede continuar. */
let sustituye = false
self.addEventListener('install', () => { sustituye = self.registration.active !== null })
self.addEventListener('activate', () => { if (sustituye) void recargarAntiguas() })

async function recargarAntiguas() {
  await self.clients.claim()
  for (const client of await self.clients.matchAll({ type: 'window' })) {
    const { port1, port2 } = new MessageChannel()
    const antigua = setTimeout(() => { client.navigate(client.url.split('#')[0]).catch(() => undefined) }, 2000)
    port1.onmessage = () => clearTimeout(antigua)
    client.postMessage('version-nueva', [port2])
  }
}
