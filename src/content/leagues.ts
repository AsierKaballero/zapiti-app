import type { LeagueId, Tier } from '../ranking/leagues'

/** Nombre de cada liga y, en las de la Sierra, por qué se llama así. */
export const LEAGUE_TEXT: Record<LeagueId, { name: string; about?: string }> = {
  bronce: { name: 'Bronce' },
  plata: { name: 'Plata' },
  oro: { name: 'Oro' },
  diamante: { name: 'Diamante' },
  bellota: { name: 'Bellota', about: 'El fruto de las encinas y alcornoques de la dehesa.' },
  olivo: { name: 'Olivo', about: 'Los bancales de manzanilla cacereña, la aceituna del aceite Gata-Hurdes.' },
  castano: { name: 'Castaño', about: 'Los castañares de San Martín de Trevejo, a los pies del Jálama.' },
  jalama: { name: 'Jálama', about: 'Una de las cumbres más altas de la sierra: Xálima en A Fala.' },
}

const ROMAN = ['', 'I', 'II', 'III']

export const tierName = ({ league, division }: Tier): string => (division ? `${LEAGUE_TEXT[league].name} ${ROMAN[division]}` : LEAGUE_TEXT[league].name)
