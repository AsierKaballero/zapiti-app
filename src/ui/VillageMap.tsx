import type { ClanId } from '../clans/clans'
import { VILLAGES } from '../content/villages'

const IDS = Object.keys(VILLAGES) as ClanId[]
/** De longitud y latitud a la hoja. El norte y el sur se estiran un poco para que quepan los nombres. */
const WIDTH = 360, HEIGHT = 330, WEST = -6.925, NORTH = 40.35
const place = ([lon, lat]: readonly [number, number]) => ({ x: (lon - WEST) * 712, y: (NORTH - lat) * 1240 })
/** Gata y Torre, y Valverde y Eljas, casi se tocan: se separan lo justo. */
const NUDGE: Partial<Record<ClanId, readonly [number, number]>> = { colmenar: [2, -14], monte: [-3, 14], dehesa: [6, 2], botica: [-12, -10], fragua: [6, 0], camposanto: [14, 8] }
const spot = (id: ClanId) => { const { x, y } = place(VILLAGES[id].at), [a, b] = NUDGE[id] ?? [0, 0]; return { x: x + a, y: y + b } }

const Motif = ({ id }: { id: ClanId }) => <path d={VILLAGES[id].motif} fill="none" strokeWidth="1.400" strokeLinecap="round" strokeLinejoin="round" />

/** Sello de tinta de un pueblo. Sin conseguir, queda el hueco. */
export function Stamp({ id, name, won }: { id: ClanId; name: string; won: boolean }) {
  return (
    <svg className={`stamp ${won ? 'won' : ''}`} viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="46" fill="none" strokeWidth="2.500" /><circle r="31" fill="none" strokeWidth="1.300" />
      <path id={`arco-${id}`} d="M-35.500 0A35.500 35.500 0 0135.500 0" fill="none" stroke="none" />
      <text><textPath href={`#arco-${id}`} startOffset="50%" textAnchor="middle" textLength={name.length > 14 ? 104 : undefined} lengthAdjust="spacingAndGlyphs">{name}</textPath></text>
      <path d="M-20 34q5-4 10 0t10 0 10 0 10 0" fill="none" strokeWidth="1.600" strokeLinecap="round" />
      {won && <g transform="scale(2)"><Motif id={id} /></g>}
    </svg>
  )
}

/** La comarca, con el sello de cada pueblo en su sitio. Con `route` se ve el camino que los une, andado hasta el último ganado, y `now` señala uno. */
export function VillageMap({ won, nameOf, label, route = [], now }: { route?: readonly ClanId[]; now?: ClanId; won: readonly ClanId[]; nameOf: (id: ClanId) => string; label: string }) {
  return (
    <svg className="village-map" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <path className="far" d="M0 74L34 44 58 62 96 30 132 58 168 26 206 56 240 34 276 62 300 52 340 90Q160 80 0 96z" />
      <path className="ridge" d="M0 106L26 78 48 96 80 62 112 94 138 76 166 98 198 66 232 98 256 82 284 102Q150 112 0 120zM80 62l-5 14 8 8M198 66l-5 13 8 8M26 78l-3 10" />
      {route.slice(1).map((id, i) => { const a = spot(route[i]), b = spot(id); return <path key={id} className={`road ${won.includes(route[i]) ? 'walked' : ''}`} d={`M${a.x} ${a.y}Q${(a.x + b.x) / 2 + (i % 2 ? 7 : -7)} ${(a.y + b.y) / 2 + (i % 2 ? -6 : 6)} ${b.x} ${b.y}`} /> })}
      {IDS.map((id) => {
        const { x, y } = spot(id), has = won.includes(id)
        return (
          <g key={id} transform={`translate(${x} ${y})`} className={[has && 'won', id === now && 'now'].filter(Boolean).join(' ')}>
            <circle r="15" />{has ? <g transform="scale(.9)"><Motif id={id} /></g> : <circle r="2.500" className="dot" />}
            <text y={VILLAGES[id].label === 'arriba' ? -20 : 28} textAnchor="middle">{nameOf(id).replace(/ (de|del|el) .+$/, '')}</text>
          </g>
        )
      })}
    </svg>
  )
}
