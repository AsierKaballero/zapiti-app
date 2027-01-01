import { knows, type DossierState } from '../achievements/dossier'
import { CLANS, membersOf, type ClanId } from '../clans/clans'
import { SOURCES, type Source } from './sources'

/** El pueblo de cada familia. Su nombre está en `clans.names[id].place` y su texto en `notebook.villages[id]`. */
export interface Village {
  /** Longitud y latitud (GeoNames), para el mapa. */
  at: readonly [lon: number, lat: number]
  /** Lado del mapa donde cabe su nombre. */
  label: 'arriba' | 'abajo'
  /** Dibujo del sello, a línea, en una casilla de 24 × 24 con el origen en el centro. */
  motif: string
  source: Source
}

export const VILLAGES: Readonly<Record<ClanId, Village>> = {
  olivar: { at: [-6.4713, 40.3223], label: 'abajo', source: SOURCES.raya, motif: 'M0-9a9 9 0 100 18 9 9 0 000-18M0-2a2 2 0 100 4 2 2 0 000-4M0-2V-9M0 2V9M-2 0H-9M2 0H9M-1.400-1.400L-6.300-6.300M1.400 1.400L6.300 6.300M-1.400 1.400L-6.300 6.300M1.400-1.400L6.300-6.300' },
  queseria: { at: [-6.7209, 40.1715], label: 'abajo', source: SOURCES.raya, motif: 'M0-10Q7-1 7 3A7 7 0 01-7 3Q-7-1 0-10M-3.500 3.500Q-3 6.500 0 7' },
  fragua: { at: [-6.5769, 40.2233], label: 'abajo', source: SOURCES.ancestral, motif: 'M.800-10q.800 4 3.600 7.200T7 3.500Q6 8.500 0 8.500T-7 3.500q0-3.200 2.800-6 0 2.800 2 3.800Q.400-3.500.800-10M-8 10H8' },
  dehesa: { at: [-6.7954, 40.2124], label: 'arriba', source: SOURCES.raya, motif: 'M0-4V-9M0-7q4-4 7-1-3 3-7 1M-4-4a2.300 2.300 0 100 4.600 2.300 2.300 0 000-4.600M0-4a2.300 2.300 0 100 4.600 2.300 2.300 0 000-4.600M4-4a2.300 2.300 0 100 4.600 2.300 2.300 0 000-4.600M-2 .600a2.300 2.300 0 100 4.600 2.300 2.300 0 000-4.600M2 .600a2.300 2.300 0 100 4.600 2.300 2.300 0 000-4.600M0 5.200a2.300 2.300 0 100 4.600 2.300 2.300 0 000-4.600' },
  colmenar: { at: [-6.8785, 40.2221], label: 'arriba', source: SOURCES.raya, motif: 'M-10 8V-6h4v3h4v-3h4v3h4v-3h4V8zM-10 1H10M-10 4.500H10M-4-3v4M4 1v3.500M-1 4.500V8M7-2v3' },
  huerta: { at: [-6.7169, 40.2011], label: 'arriba', source: SOURCES.raya, motif: 'M0-6a7.500 7.500 0 100 15 7.500 7.500 0 000-15M0-6Q0-9 2-10M1-7q4-4 8-1-3 4-8 1M-3.500-1Q-5 1-4.500 3.500' },
  monte: { at: [-6.8462, 40.2165], label: 'abajo', source: SOURCES.raya, motif: 'M0-9Q2-6 6-4 10 0 7 5 3 9 0 9T-7 5Q-10 0-6-4-2-6 0-9M-7.300 4.500Q0 1 7.300 4.500M-3-3Q-5-1-5 1' },
  botica: { at: [-6.5968, 40.2376], label: 'arriba', source: SOURCES.raya, motif: 'M-5 9V-6l5-4 5 4V9zM0-10V9M-5-6h10M-2.500-2v3M2.500-2v3M-8 9H8' },
  corral: { at: [-6.7926, 40.1149], label: 'abajo', source: SOURCES.repsol, motif: 'M-10-4L0-10 10-4V9H-10zM-10-4H10M-7-1v3M-3.500-1v3M0-1v3M3.500-1v3M7-1v3M-7 5v2M7 5v2M-3.500 5v2M3.500 5v2M-1.300 9V5h2.600v4' },
  camposanto: { at: [-6.5478, 40.1853], label: 'abajo', source: SOURCES.raya, motif: 'M-9 9V-3h3v2h3v-2h3V9M-6.500 9V5a2 2 0 014 0v4M-10 9H10M6 9V6M6 6Q2 4 6-10 10 4 6 6' },
}

/** Sellos conseguidos: el de un pueblo lo pone la primera victoria contra cualquiera de su familia. */
export const stampsOf = (dossier: DossierState): ClanId[] => CLANS.filter((c) => membersOf(c).some((id) => knows(dossier, id, 'victoria'))).map((c) => c.id)
