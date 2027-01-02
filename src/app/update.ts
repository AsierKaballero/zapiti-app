import { keepCast } from './cast'

/** Pantallas sin nada a medias: recargar en ellas no interrumpe a nadie. */
const QUIET = ['', 'aprender', 'ranking', 'reglas', 'historial', 'reto', 'guiada', 'logros', 'cuaderno', 'familias', 'alacena']
/** Lo que se guarda solo: se puede recargar mientras la app no está a la vista. */
const SAVED = [...QUIET, 'mesa', 'ajustes']
/** La mesa del reto (`reto/mesa`) es una partida como otra cualquiera. En la partida guiada o al repetir una mano no se guarda a medias: ahí no se recarga. */
const screen = () => { const [name, inner] = window.location.hash.replace(/^#\/?/, '').split('/'); return (name === 'reto' || name === 'guiada') && inner ? inner : name }
const canReload = () => (document.visibilityState === 'hidden' ? SAVED : QUIET).includes(screen())

/** Código y estilos con los que se abrió esta página: identifican su versión. */
const ownFiles = () => [...document.querySelectorAll('head script[src], head link[rel=stylesheet]')].map((e) => (e.getAttribute('src') ?? e.getAttribute('href'))!)

/** Espera a que una versión acabe de instalarse o se descarte. */
const settled = (worker: ServiceWorker | null) => new Promise<void>((resolve) => {
  const look = () => { if (!worker || worker.state === 'activated' || worker.state === 'redundant') resolve() }
  worker?.addEventListener('statechange', look)
  look()
})

/**
 * Guarda la app para usarla sin conexión y la mantiene al día. Al abrirla con
 * conexión ya llega la versión publicada (`public/sw-al-dia.js`). Si sale otra
 * con la app abierta, se descarga por detrás y la app se recarga sola, salvo que
 * haya una partida, una lección o un anotador a medias: entonces espera a salir
 * o, si la partida está guardada, a que la app quede en segundo plano.
 */
export function keepUpdated(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const { serviceWorker } = navigator
  const files = ownFiles()
  // En la primera visita no hay versión anterior que sustituir.
  let installed = serviceWorker.controller !== null
  let stale = false
  const apply = () => {
    if (!stale || !canReload()) return
    stale = false
    window.location.reload()
  }
  serviceWorker.addEventListener('controllerchange', () => {
    const replaced = installed
    installed = true
    if (!replaced) return
    // Puede que esta página ya se abriera con la versión nueva.
    void fetch('./index.html').then((r) => r.text()).then((html) => !files.every((f) => html.includes(`"${f}"`)), () => true).then((old) => {
      stale = old
      apply()
    })
  })
  // Contesta al service worker: esta versión se recarga ella misma cuando conviene.
  serviceWorker.addEventListener('message', (e) => e.ports[0]?.postMessage('ok'))
  serviceWorker.startMessages()
  window.addEventListener('hashchange', apply)
  // Una parte que ya no existe en la web, porque se publicó otra versión.
  window.addEventListener('vite:preloadError', () => { if (stale) window.location.reload() })
  window.addEventListener('load', () => {
    void serviceWorker.register('./sw.js', { scope: './' }).then((registration) => {
      const look = async () => {
        try {
          // Si aún se instala la anterior, el navegador da por hecha la comprobación y se perdería la última.
          await settled(registration.installing ?? registration.waiting)
          await registration.update()
        } catch { /* sin conexión o bloqueado */ }
      }
      // El navegador puede aplazar su propia comprobación mientras la mesa está en marcha.
      void look()
      // Cuando la app ya está instalada, los personajes que se pueden encontrar.
      void serviceWorker.ready.then(async ({ active }) => { await settled(active); if (!serviceWorker.controller) await new Promise((r) => serviceWorker.addEventListener('controllerchange', r, { once: true })); await keepCast() })
      // En el móvil la app se reanuda sin volver a cargarse: se mira al volver a ella.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void look()
        else apply()
      })
    }, () => undefined)
  })
}
