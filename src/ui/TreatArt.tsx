import type { ReactNode } from 'react'
import type { TreatId } from '../table'

const INK = '#2a1710'
const oval = (cx: number, cy: number, rx: number, ry: number, fill: string, key?: number) => <ellipse key={key} cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} />
const many = (spots: readonly (readonly [number, number])[], draw: (x: number, y: number, i: number) => ReactNode) => spots.map(([x, y], i) => draw(x, y, i))
const shine = (d: string) => <path d={d} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
const bowl = (fill: string) => <><path d="M6 25h36q-2 16-12 18H18Q8 41 6 25z" fill={fill} />{shine('M11 30q2 6 6 8')}</>

/** Dibujo de cada convite, para la mesa plana, la bandeja y Premios. En 3D se modelan en `escena/convites.ts`. */
const ART: Record<TreatId, ReactNode> = {
  aceitunas: <>{many([[14, 21], [23, 18], [33, 20], [19, 24], [28, 24], [37, 24]], (x, y, i) => oval(x, y, 5.4, 4.6, ['#7d8f3a', '#5b6b2a', '#94a548'][i % 3], i))}{bowl('#b8693c')}</>,
  pitarra: <><path d="M10 17q0-4 4-6l-1-6h12l-1 6q6 4 6 14t-5 18H13Q7 37 7 27t3-10z" fill="#b8693c" /><path d="M29 16q8 0 7 8t-8 9" fill="none" strokeWidth="3" />{shine('M12 21q-2 6 0 12')}<path d="M33 30h11l-2 12h-7z" fill="#7a1f33" /><path d="M33 30h11l-.6 3.500h-9.800z" fill="#f6e9e2" /></>,
  queso: <><path d="M5 24q0-9 19-9t19 9v11q0 8-19 8T5 35z" fill="#d9a441" /><ellipse cx="24" cy="24" rx="19" ry="9" fill="#e9bd62" /><path d="M24 24l17-4q3 4 1 8v11q-4 3-9 3.500z" fill="#f6e3a6" /><path d="M24 24l9 8.500" fill="none" />{many([[34, 27], [38, 33], [36, 38]], (x, y, i) => <circle key={i} cx={x} cy={y} r="1.300" fill="#d9b765" strokeWidth=".8" />)}</>,
  castanas: <>{many([[15, 21], [33, 21], [24, 18]], (x, y, i) => <g key={i}><path d={`M${x - 8} ${y + 3}q1-9 8-13 7 4 8 13-8 5-16 0z`} fill="#7a3d20" /><path d={`M${x - 4} ${y - 1}l8-2M${x - 1} ${y - 5}l2 8`} stroke="#f0cf97" fill="none" /></g>)}<path d="M5 24h38l-4 15q-15 7-30 0z" fill="#c9a05a" /><path d="M8 31q16 6 32 0M14 26l2 15M24 27v15M34 26l-2 15" fill="none" strokeWidth="1.300" /></>,
  perrunillas: <><ellipse cx="24" cy="34" rx="20" ry="8" fill="#f4ead8" />{many([[15, 31], [33, 31], [24, 35], [24, 24]], (x, y, i) => <g key={i}><ellipse cx={x} cy={y} rx="9" ry="5.600" fill="#d99a4e" /><path d={`M${x - 3} ${y - 1}q3-3 6 0-3 3-6 0z`} fill="#f7e6c4" strokeWidth="1" /></g>)}</>,
  cafe: <><ellipse cx="22" cy="40" rx="18" ry="4.500" fill="#f4ead8" /><path d="M8 19h27q0 19-9 21h-9Q8 38 8 19z" fill="#fbf4e6" /><path d="M35 22q8-1 7 6t-10 6" fill="none" strokeWidth="3" /><ellipse cx="21.500" cy="19" rx="13.500" ry="4.500" fill="#4a2615" /><path d="M17 11q-3-3 0-6M25 11q-3-3 0-6" fill="none" strokeOpacity=".5" />{shine('M12 25q1 7 5 10')}</>,
}

export const TreatArt = ({ item }: { item: TreatId }) => <svg className="treat" viewBox="0 0 48 48" aria-hidden="true" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ART[item]}</svg>
