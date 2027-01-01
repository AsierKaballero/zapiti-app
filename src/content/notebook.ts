import type { LeagueId } from '../ranking/leagues'
import { SOURCES, type Source } from './sources'

/**
 * Cuaderno de la Sierra: cada liga abre una página sobre el sitio donde se juega. El texto está en
 * `src/i18n/locales` y la foto sale de `npm run cuaderno`. Ninguna página va sin una fuente que se pueda leer.
 */
export const NOTEBOOK: Record<LeagueId, { source: Source }> = {
  bronce: { source: SOURCES.zapiti },
  plata: { source: SOURCES.redex },
  oro: { source: { name: 'Los Pueblos más Bonitos de España', url: 'https://lospueblosmasbonitosdeespana.org/pueblos/san-martin-de-trevejo/pois/bodegas-boigas' } },
  diamante: { source: { name: 'Los Pueblos más Bonitos de España', url: 'https://lospueblosmasbonitosdeespana.org/pueblos/san-martin-de-trevejo/pois/torre-del-campanario' } },
  bellota: { source: { name: 'Universidad de Extremadura', url: 'https://www.unex.es/conoce-la-uex/centros/eia/contenido_portlets_configurables/archivos/iag/2006/2006_11%20Los%20productos%20de%20la%20dehesa.pdf' } },
  olivo: { source: { name: 'Turismo Cáceres', url: 'https://www.turismocaceres.org/en/node/2688' } },
  castano: { source: SOURCES.redex },
  jalama: { source: { name: 'Coloquios Históricos de Extremadura', url: 'https://www.chdetrujillo.com/wp-content/uploads/2008/18_jalama_xalima.pdf' } },
}

/** Leyendas de la Sierra: las cuentan las ligas más altas. */
const TALES = {
  diamante: { source: SOURCES.raya },
  bellota: { source: SOURCES.ancestral },
  olivo: { source: SOURCES.ancestral },
  castano: { source: SOURCES.raya },
  jalama: { source: SOURCES.ancestral },
} satisfies Partial<Record<LeagueId, { source: Source }>>
export type LegendId = keyof typeof TALES
export const LEGENDS: Readonly<Record<LegendId, { source: Source }>> = TALES
export const LEGEND_IDS = Object.keys(TALES) as LegendId[]
export const isLegend = (league: LeagueId): league is LegendId => Object.hasOwn(TALES, league)
