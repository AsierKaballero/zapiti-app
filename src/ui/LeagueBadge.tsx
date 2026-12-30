import type { ReactNode } from 'react'
import { tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import type { LeagueId, Tier } from '../ranking/leagues'

const INK = '#17231d'

/** Borde, fondo y dibujo del escudo de cada liga, en un lienzo de 64 × 72. */
const ART: Record<LeagueId, { rim: string; field: string; art: ReactNode }> = {
  bronce: { rim: '#8a4f24', field: '#c98348', art: <Coin light="#eab585" dark="#8a4f24" /> },
  plata: { rim: '#6f7c82', field: '#aebac0', art: <Coin light="#f1f5f6" dark="#6f7c82" /> },
  oro: { rim: '#94640c', field: '#dba32a', art: <Coin light="#fbdf8c" dark="#94640c" /> },
  diamante: {
    rim: '#1f5d74', field: '#2f86a3',
    art: <g strokeLinejoin="round" stroke="#1f5d74" strokeWidth="1.500"><path d="M20 20h24l8 10-20 23-20-23z" fill="#a9e2f0" /><path d="M20 20l4 10 8 23-20-23zM44 20l-4 10-8 23 20-23z" fill="#6cc3da" /><path d="M24 30l8-10 8 10z" fill="#e9fbff" /></g>,
  },
  bellota: {
    rim: '#4d3a1c', field: '#8c9a52',
    art: <g stroke={INK} strokeWidth="1.500" strokeLinejoin="round"><path d="M32 20q0-5 4-8" fill="none" strokeWidth="3" strokeLinecap="round" /><path d="M20 30q0 17 12 26 12-9 12-26z" fill="#c07a35" /><path d="M25 33q0 9 4 14" fill="none" stroke="#eab778" strokeWidth="2.500" strokeLinecap="round" /><path d="M16 31q0-12 16-12t16 12q-16 5-32 0z" fill="#6d4a22" /><path d="M23 23l5 9M31 20l5 13M41 22l3 10M41 22l-6 11M33 20l-7 12M24 23l-4 9" stroke="#a87c46" strokeWidth="1.200" /></g>,
  },
  olivo: {
    rim: '#39491f', field: '#d9d6a3',
    art: <g stroke={INK} strokeWidth="1.300" strokeLinejoin="round"><path d="M15 50Q30 40 47 15" fill="none" stroke="#5d4424" strokeWidth="3" strokeLinecap="round" />{[[26, 42, -95], [35, 32, -100], [42, 22, -110], [24, 43, 15], [33, 35, 5], [41, 24, 0]].map(([x, y, a]) => <path key={`${x}-${a}`} transform={`translate(${x} ${y}) rotate(${a})`} d="M0 0q8-6 17 0-9 6-17 0z" fill={a < 0 ? '#5d7a38' : '#7f9b52'} />)}<ellipse cx="34" cy="48" rx="6" ry="7.500" fill="#4f5f24" /><ellipse cx="46" cy="40" rx="5.500" ry="7" fill="#3c2a3d" /></g>,
  },
  castano: {
    rim: '#4a2413', field: '#c96f34',
    art: <g stroke={INK} strokeWidth="1.500" strokeLinejoin="round"><path d="M32 12l4 7 7-4 1 8 8-1-2 8 7 3-6 6 5 6-8 2H16l-8-2 5-6-6-6 7-3-2-8 8 1 1-8 7 4z" fill="#a7b356" /><path d="M32 23q3 6 11 9 6 4 4 12-5 9-15 9t-15-9q-2-8 4-12 8-3 11-9z" fill="#6b2f16" /><path d="M18 44q14-6 28 0-4 9-14 9t-14-9z" fill="#dcb488" /><path d="M24 36q3-1 5-4" fill="none" stroke="#c98a5e" strokeWidth="2.500" strokeLinecap="round" /></g>,
  },
  jalama: {
    rim: '#c98f16', field: '#24496b',
    art: <g strokeLinejoin="round"><circle cx="44" cy="21" r="6" fill="#f6cf62" /><path d="M6 48l12-15 6 6 10-19 12 17 4-4 8 13-6 10-20 13-20-13z" fill="#5f7f86" /><path d="M34 20l12 17-7-3-4 5-4-6-6 5z" fill="#f4f7f5" /><path d="M8 50q12-8 24-2t24 0l-6 9-18 12-18-12z" fill="#2f6b4a" /></g>,
  },
}

function Coin({ light, dark }: { light: string; dark: string }) {
  return <g stroke={dark} strokeWidth="1.500"><circle cx="32" cy="33" r="18" fill={light} /><circle cx="32" cy="33" r="13.500" fill="none" strokeDasharray="2 2.200" /><path d="M32 23l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={dark} stroke="none" /></g>
}

const SHIELD = 'M32 3l27 7v28q0 20-27 31Q5 58 5 38V10z'

/** Escudo de una liga, con un galón por división ganada: uno en III, tres en I. `plain` lo pinta sin galones. */
export function LeagueBadge({ tier, plain }: { tier: Tier; plain?: boolean }) {
  const { t } = useI18n()
  const { rim, field, art } = ART[tier.league]
  const pips = plain || !tier.division ? 0 : 4 - tier.division
  return (
    <svg className="league-badge" viewBox="0 0 64 72" role={plain ? undefined : 'img'} aria-hidden={plain} aria-label={plain ? undefined : tierName(t, tier)}>
      <path d={SHIELD} fill={field} />
      {art}
      <path d={SHIELD} fill="none" stroke={rim} strokeWidth="5" strokeLinejoin="round" />
      {Array.from({ length: pips }, (_, i) => <circle key={i} cx={32 + (i - (pips - 1) / 2) * 11} cy="58" r="4" fill="#fff" stroke={rim} strokeWidth="2" />)}
    </svg>
  )
}
