import type { LeagueId } from '../ranking/leagues'

/**
 * Cuaderno de la Sierra: cada liga abre una página sobre el sitio donde se juega. El texto está en
 * `src/i18n/locales` y la foto sale de `npm run cuaderno`. Ninguna página va sin una fuente que se pueda leer.
 */
export const NOTEBOOK: Record<LeagueId, { source: { name: string; url: string } }> = {
  bronce: { source: { name: 'zapiti.es', url: 'https://zapiti.es/' } },
  plata: { source: { name: 'Redex, Sierra de Gata', url: 'https://redex.org/storage/media/documents/606/01-web-folleto-sierra-de-gata.pdf' } },
  oro: { source: { name: 'Los Pueblos más Bonitos de España', url: 'https://lospueblosmasbonitosdeespana.org/pueblos/san-martin-de-trevejo/pois/bodegas-boigas' } },
  diamante: { source: { name: 'Los Pueblos más Bonitos de España', url: 'https://lospueblosmasbonitosdeespana.org/pueblos/san-martin-de-trevejo/pois/torre-del-campanario' } },
  bellota: { source: { name: 'Universidad de Extremadura', url: 'https://www.unex.es/conoce-la-uex/centros/eia/contenido_portlets_configurables/archivos/iag/2006/2006_11%20Los%20productos%20de%20la%20dehesa.pdf' } },
  olivo: { source: { name: 'Turismo Cáceres', url: 'https://www.turismocaceres.org/en/node/2688' } },
  castano: { source: { name: 'Redex, Sierra de Gata', url: 'https://redex.org/storage/media/documents/606/01-web-folleto-sierra-de-gata.pdf' } },
  jalama: { source: { name: 'Coloquios Históricos de Extremadura', url: 'https://www.chdetrujillo.com/wp-content/uploads/2008/18_jalama_xalima.pdf' } },
}
