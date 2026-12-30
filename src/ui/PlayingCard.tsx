import type { ReactNode } from 'react'
import { parseCard, type CardId, type Rank, type Suit } from '../engine'
import { cardName } from '../i18n'
import { useI18n } from '../i18n/useI18n'

/** Baraja dibujada para la app: palos y figuras propios, con la «pinta» tradicional del marco. */

const INK: Record<Suit, string> = { oros: '#c98a12', copas: '#b8321f', espadas: '#2b5f8a', bastos: '#3f7a3a' }

function SuitMark({ suit }: { suit: Suit }) {
  switch (suit) {
    case 'oros':
      return (<g><circle r="10" fill="#e8b130" stroke="#8a5a08" strokeWidth="1.2" /><circle r="7" fill="none" stroke="#8a5a08" strokeWidth=".9" strokeDasharray="1.6 1.2" />
        {[0, 45, 90, 135].map((a) => <ellipse key={a} rx="5" ry="1.7" transform={`rotate(${a})`} fill="#b8321f" />)}<circle r="1.8" fill="#fbe9b0" /></g>)
    case 'copas':
      return (<g stroke="#6b1a10" strokeWidth="1"><path d="M-8-10h16c0 9-3 13-6.500 14v3l4.500 3h-12l4.500-3v-3C-5 3-8-1-8-10z" fill="#cf3f28" /><path d="M-8-10h16l-.6 3.600h-14.800z" fill="#e8b130" /><path d="M-3.500-3.500Q0 1 3.500-3.500" fill="none" stroke="#f7d9a0" /></g>)
    case 'espadas':
      return (<g stroke="#17334b" strokeWidth=".9"><path d="M0-12l2.600 4v12h-5.200v-12z" fill="#7fb0d6" /><path d="M0-10v13" /><rect x="-7" y="4" width="14" height="2.400" rx="1.200" fill="#e8b130" /><rect x="-1.500" y="6.400" width="3" height="4" fill="#b8321f" /><circle cy="11" r="1.600" fill="#e8b130" /></g>)
    case 'bastos':
      return <g stroke="#4a2a12" strokeWidth=".9" strokeLinejoin="round" transform="rotate(14)"><path d="M-2.500 -9.500l-4-1.800 1-2 4.300 1.300M3.300-4.500l3.800-2.600 1.200 1.800-4.200 3" fill="#a9713a" /><path d="M-4-11.500C-2-13.500 2.500-13.500 4-11.500L4.300-6 3.300-1.500 3.200 4 2 11.500C1 13-1.200 13-2 11.500L-2.900 4.500-2.700-1-4.200-6z" fill="#a9713a" /><path d="M-1.500-8v5M1.200-3v6M-.6 4v4.500" fill="none" strokeWidth=".8" /><ellipse cy="-11.800" rx="3.300" ry="1.200" fill="#efcf95" /><path d="M-2.800 2q-5-1-5.500-5.500 5 .2 5.500 5.500zM2.800 6q4.500-.5 5.500-4.500-5-.5-5.500 4.500z" fill="#4f9440" stroke="#23421f" /></g>
  }
}

/** Posición [x, y, escala] de cada símbolo sobre 100 × 154. */
const PIPS: Partial<Record<Rank, readonly [number, number, number][]>> = {
  1: [[50, 77, 3]],
  2: [[50, 46, 1.8], [50, 108, 1.8]],
  3: [[50, 38, 1.5], [50, 77, 1.5], [50, 116, 1.5]],
  4: [[31, 47, 1.5], [69, 47, 1.5], [31, 107, 1.5], [69, 107, 1.5]],
  5: [[30, 42, 1.4], [70, 42, 1.4], [50, 77, 1.4], [30, 112, 1.4], [70, 112, 1.4]],
  6: [[31, 40, 1.3], [69, 40, 1.3], [31, 77, 1.3], [69, 77, 1.3], [31, 114, 1.3], [69, 114, 1.3]],
  7: [[30, 40, 1.2], [70, 40, 1.2], [50, 58, 1.2], [30, 78, 1.2], [70, 78, 1.2], [30, 114, 1.2], [70, 114, 1.2]],
}

function Figure({ rank, suit }: { rank: Rank; suit: Suit }) {
  const c = INK[suit]
  const face = (x: number, y: number) => (<g transform={`translate(${x} ${y})`}><ellipse rx="9" ry="10.500" fill="#edbd97" stroke="#4b2a18" /><path d="M-4-1.500h2.500M1.500-1.500h2.500M0 0v3.500M-2.500 6h5" stroke="#4b2a18" strokeWidth="1.300" fill="none" strokeLinecap="round" /></g>)
  let body: ReactNode
  if (rank === 12)
    body = (<><path d="M24 138l6-58q20-14 40 0l6 58z" fill={c} /><path d="M42 74h16l5 64h-26z" fill="#f4efe0" /><path d="M46 84h8M45 96h10M44 108h12M43 120h14" stroke="#e0a526" strokeWidth="3" /><path d="M26 82q24 16 48 0l2 11q-26 14-52 0z" fill="#fbfaf4" />
      {face(50, 58)}<path d="M41 61q9 6 18 0-1 16-9 18-8-2-9-18z" fill="#7a5a40" /><path d="M46 65h8" stroke="#edbd97" strokeWidth="1.500" /><path d="M38 49V34l6 7 6-10 6 10 6-7v15z" fill="#e8b130" /></>)
  else if (rank === 11)
    body = (<><path d="M22 138c0-26 8-40 26-44l20-22c5-3 11-1 13 4l5 14-7 6-12-3-5 12 6 33z" fill="#8a5a3a" /><path d="M66 74l3-9 6 8z" fill="#8a5a3a" /><circle cx="73" cy="81" r="1.500" fill="#1c120c" stroke="none" /><path d="M64 78q-10 8-13 20" stroke="#3b2416" strokeWidth="4" fill="none" /><path d="M80 90L52 104" stroke="#e0a526" strokeWidth="2" />
      <path d="M26 104q2-30 18-32 14 2 14 24l-6 18H30z" fill={c} /><path d="M34 84l16 8" stroke="#e0a526" strokeWidth="3" />{face(43, 58)}<path d="M31 50q12-14 25-2l-2 3H32z" fill={c} /><path d="M52 44q10-4 12-12" stroke="#e0a526" strokeWidth="3" fill="none" /></>)
  else
    body = (<><path d="M30 104l4-24q16-12 32 0l4 24z" fill={c} /><path d="M50 74v30" stroke="#e0a526" strokeWidth="3" /><path d="M34 82l-9 20 6 3 8-14M66 82l9 20-6 3-8-14" fill={c} /><path d="M32 104h36l-3 10H35z" fill="#e0a526" /><path d="M37 114h10v24H36zM53 114h10l1 24H53z" fill="#f4efe0" /><path d="M34 138h14v-6H36zM52 138h14l-2-6H52z" fill="#4b2a18" />
      <path d="M39 56q-3 14 2 16h18q5-2 2-16z" fill="#6b3f22" />{face(50, 58)}<path d="M35 51q2-13 17-12t14 10q-15-4-31 2z" fill={c} /></>)
  return <g stroke="#2a1a10" strokeWidth="1.200" strokeLinejoin="round">{body}</g>
}

/** Cortes del marco: 0 en oros, 1 en copas, 2 en espadas y 3 en bastos. */
const CUTS: Record<Suit, readonly number[]> = { oros: [], copas: [50], espadas: [40, 60], bastos: [32, 50, 68] }

function Frame({ suit }: { suit: Suit }) {
  const edge = (y: number) => {
    const stops = [8, ...CUTS[suit].flatMap((x) => [x - 3, x + 3]), 92]
    return Array.from({ length: stops.length / 2 }, (_, i) => <path key={i} d={`M${stops[i * 2]} ${y}H${stops[i * 2 + 1]}`} />)
  }
  return <g stroke={INK[suit]} strokeWidth="1.400" fill="none">{edge(8)}{edge(146)}<path d="M8 8V146M92 8V146" /></g>
}

export function PlayingCard({ card, className = '' }: { card: CardId; className?: string }) {
  const { t } = useI18n()
  const { rank, suit } = parseCard(card)
  return (
    <svg className={`card ${className}`} viewBox="0 0 100 154" role="img" aria-label={cardName(t, card)}>
      <rect x=".5" y=".5" width="99" height="153" rx="8" fill="#fdfdf8" stroke="#c4c8bd" />
      <Frame suit={suit} />
      {PIPS[rank]?.map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><SuitMark suit={suit} /></g>)}
      {rank >= 10 && <><Figure rank={rank} suit={suit} /><g transform="translate(77 30) scale(1.150)"><SuitMark suit={suit} /></g></>}
      <g fill="#17231d" fontFamily="'Figtree Variable', sans-serif" fontWeight="800" fontSize="16">
        <rect x="3" y="3" width={rank > 9 ? 23 : 15} height="18" fill="#fdfdf8" /><text x="5" y="18">{rank}</text>
        <g transform="rotate(180 50 77)"><rect x="3" y="3" width={rank > 9 ? 23 : 15} height="18" fill="#fdfdf8" /><text x="5" y="18">{rank}</text></g>
      </g>
    </svg>
  )
}

export function CardBack({ className = '' }: { className?: string }) {
  return (
    <svg className={`card ${className}`} viewBox="0 0 100 154" aria-hidden="true">
      <rect x=".5" y=".5" width="99" height="153" rx="8" fill="#fdfdf8" stroke="#c4c8bd" /><rect x="7" y="7" width="86" height="140" rx="4" fill="#8f2618" />
      <g stroke="#e8b130" strokeWidth="1.500" fill="none" opacity=".8">{[22, 50, 78].flatMap((x) => [28, 60, 94, 126].map((y) => <path key={`${x}-${y}`} d={`M${x} ${y - 13}l11 13-11 13-11-13z`} />))}</g>
    </svg>
  )
}
