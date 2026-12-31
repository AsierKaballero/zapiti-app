/** Pantallas sin nada a medias: recargar en ellas no interrumpe a nadie. */
const QUIET = ['', 'aprender', 'ranking', 'reglas', 'historial']
const quiet = () => QUIET.includes(window.location.hash.replace(/^#\/?/, '').split('/')[0])

/**
 * Guarda la app para usarla sin conexión y la mantiene al día. La versión nueva
 * se descarga por detrás; cuando está lista, la app se recarga sola, salvo que
 * haya una partida, una lección o un anotador a medias: entonces espera a salir.
 */
export function keepUpdated(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const { serviceWorker } = navigator
  // En la primera visita no hay versión anterior que sustituir.
  let installed = serviceWorker.controller !== null
  let stale = false
  const apply = () => {
    if (!stale || !quiet()) return
    stale = false
    window.location.reload()
  }
  serviceWorker.addEventListener('controllerchange', () => {
    stale = installed
    installed = true
    apply()
  })
  window.addEventListener('hashchange', apply)
  window.addEventListener('load', () => {
    void serviceWorker.register('./sw.js', { scope: './' }).then((registration) => {
      // En el móvil la app se reanuda sin volver a cargarse: se mira al volver a ella.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => undefined)
      })
    }, () => undefined)
  })
}
