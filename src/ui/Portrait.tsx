import type { CharacterSpec } from '../content/characters'
import type { TellId } from '../content/styles'
import type { GestureId } from '../engine'

export type Glance = 'frente' | 'izquierda' | 'derecha' | 'abajo' | 'arriba'

const EYES: Record<Glance, [number, number]> = { frente: [0, 0.6], izquierda: [-2.4, 0.4], derecha: [2.4, 0.4], abajo: [0, 2.4], arriba: [0, -1.8] }

/** Retrato con expresión: la seña cambia cejas, ojos, boca o mano. */
export function Portrait({ who, gesture = null, tell = null, glance = 'abajo', label }: { who: CharacterSpec; gesture?: GestureId | null; tell?: TellId | null; glance?: Glance; label?: string }) {
  const [dx, dy] = EYES[glance]
  const brows = gesture === 'cejas' ? -8 : 0
  const dark = '#2a1a12'
  return (
    <svg className="portrait" viewBox="0 0 120 132" role="img" aria-label={label ?? who.name}>
      <Body who={who} />
      {who.hairStyle === 'melena' && <path d="M29 52q-8 34 2 50h58q10-16 2-50z" fill={who.hair} />}
      {who.hairStyle === 'moño' && <circle cx="60" cy="13" r="11" fill={who.hair} />}
      <path d="M51 84h18v17q-9 8-18 0z" fill={who.skin} /><path d="M51 88q9 8 18 0v5q-9 7-18 0z" fill="#000" opacity=".13" />
      <circle cx="33" cy="60" r="6" fill={who.skin} /><circle cx="87" cy="60" r="6" fill={who.skin} />
      <path d="M34 50q0-27 26-27t26 27v14q-3 27-26 28-23-1-26-28z" fill={who.skin} />
      <ellipse cx="43" cy="71" rx="5" ry="3.500" fill="#c4502f" opacity=".22" /><ellipse cx="77" cy="71" rx="5" ry="3.500" fill="#c4502f" opacity=".22" />
      {who.hairStyle !== 'calvo' && <path d="M33 56q-2-36 27-36t27 36q-3-15-9-20-18 5-36 0-6 5-9 20z" fill={who.hair} />}
      <g className="eyes">
        <Eye x={47} dx={dx} dy={dy} closed={gesture === 'ojos'} wide={gesture === 'cejas'} />
        <Eye x={73} dx={dx} dy={dy} closed={gesture === 'ojos' || gesture === 'guino'} squint={gesture === 'guino'} wide={gesture === 'cejas'} />
      </g>
      {who.glasses && <g fill="none" stroke="#2f3a44" strokeWidth="1.800"><circle cx="47" cy="58" r="9" /><circle cx="73" cy="58" r="9" /><path d="M56 57q4-3 8 0M38 57l-5-2M82 57l5-2" /></g>}
      <path d="M60 60q-5 9-1 11 3 1 5-1" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="2" strokeLinecap="round" />
      {who.beard === 'barba' && <path d="M35 66q2 27 25 29 23-2 25-29-5 9-13 9H48q-8 0-13-9z" fill={who.hair} />}
      <Mouth gesture={gesture} dark={dark} />
      {who.beard && gesture !== 'beso' && <path d="M45 76q8-6 15-2 7-4 15 2-8 3-15 1-7 2-15-1z" fill={who.hair} />}
      <Hat who={who} />
      <g className="brows" style={{ transform: `translateY(${brows}px)` }} stroke={who.hair === '#e4e0d8' ? '#9a948a' : who.hair} strokeWidth="3.200" strokeLinecap="round" fill="none"><path d="M40 50q6-4 13-1M67 49q7-3 13 1" /></g>
      {gesture === 'cejas' && <path d="M24 40l-7-6M22 50h-9M96 40l7-6M98 50h9" stroke="#e0a526" strokeWidth="3" strokeLinecap="round" />}
      {(gesture === 'pulgar' || gesture === 'indice' || gesture === 'menique') && <Hand skin={who.skin} finger={gesture} />}
      {tell && <Tell skin={who.skin} tell={tell} />}
    </svg>
  )
}

function Eye({ x, dx, dy, closed, squint, wide }: { x: number; dx: number; dy: number; closed: boolean; squint?: boolean; wide?: boolean }) {
  if (closed) return <path d={squint ? `M${x - 6} 60q6-5 12 0` : `M${x - 6} 58q6 4 12 0`} fill="none" stroke="#2a1a12" strokeWidth="2.600" strokeLinecap="round" />
  return <g><ellipse cx={x} cy="58" rx={wide ? 7 : 6} ry={wide ? 7.500 : 5} fill="#fff" /><circle className="pupil" cx={x} cy="58" r="3" fill="#2a1a12" style={{ transform: `translate(${dx}px, ${dy}px)` }} /></g>
}

function Mouth({ gesture, dark }: { gesture: GestureId | null; dark: string }) {
  if (gesture === 'beso') return <g fill="#b8321f"><path d="M54 80q3-4 6-1 3-3 6 1-2 6-6 6t-6-6z" /><path d="M56 81h8" stroke="#6b1a10" strokeWidth="1.500" /></g>
  if (gesture === 'lengua') return <g><path d="M50 78q10 5 20 0-2 7-10 7t-10-7z" fill="#5a1710" /><path d="M55 82h10v7q-5 6-10 0z" fill="#e0665a" /><path d="M60 83v5" stroke="#a83a32" strokeWidth="1.200" /></g>
  return <path d={gesture === 'guino' ? 'M50 79q10 8 19-2' : 'M51 80q9 4 18 0'} fill="none" stroke={dark} strokeWidth="2.400" strokeLinecap="round" />
}

function Hand({ skin, finger }: { skin: string; finger: 'pulgar' | 'indice' | 'menique' }) {
  const stroke = { stroke: '#5a3320', strokeWidth: 1.6, strokeLinejoin: 'round' as const }
  return (
    <g className="hand" transform="translate(84 94)">
      {finger === 'pulgar' && <rect x="-1" y="-20" width="10" height="26" rx="5" fill={skin} {...stroke} />}
      {finger === 'indice' && <rect x="1" y="-27" width="8" height="32" rx="4" fill={skin} {...stroke} />}
      {finger === 'menique' && <rect x="19" y="-19" width="7" height="25" rx="3.500" fill={skin} {...stroke} />}
      <rect x="-2" y="0" width="29" height="24" rx="8" fill={skin} {...stroke} />
      <path d="M6 2v11M13 2v11M20 2v11" stroke="#5a3320" strokeWidth="1.400" opacity=".6" />
      {finger !== 'pulgar' && <rect x="-3" y="11" width="20" height="8" rx="4" fill={skin} {...stroke} />}
    </g>
  )
}

/** Dónde se lleva la mano cada gesto delator y cómo la mueve. */
const TELLS: Record<TellId, [x: number, y: number, move: 'roza' | 'golpea']> = {
  panuelo: [84, 26, 'roza'], bigote: [70, 72, 'roza'], frente: [70, 34, 'roza'], ala: [90, 30, 'roza'], barba: [70, 86, 'roza'], gafas: [82, 52, 'roza'],
  dedos: [80, 110, 'golpea'], mono: [66, 2, 'roza'], cartas: [40, 106, 'roza'], nuca: [92, 62, 'roza'], abeja: [96, 40, 'golpea'], trenza: [84, 92, 'roza'], cuenta: [88, 72, 'golpea'], tierra: [66, 98, 'roza'], cabeza: [96, 16, 'golpea'], nudillos: [84, 112, 'golpea'],
}
function Tell({ skin, tell }: { skin: string; tell: TellId }) {
  const [x, y, move] = TELLS[tell]
  // No usa las manos: dos rayas junto a la cabeza dicen hacia dónde la mueve.
  if (tell === 'cabeza') return <g transform={`translate(${x} ${y})`}><path className={`tell ${move}`} d="M0 0q10 6 11 18M9 -7q14 9 15 25" fill="none" stroke="#5a3320" strokeWidth="3" strokeLinecap="round" /></g>
  return (
    <g transform={`translate(${x} ${y})`}><g className={`tell ${move}`}>
      {tell === 'cartas' && <g fill="#fbf6e6" stroke="#5a3320" strokeWidth="1.400"><rect x="-14" y="-16" width="16" height="24" rx="2" transform="rotate(-14)" /><rect x="0" y="-16" width="16" height="24" rx="2" transform="rotate(8)" /></g>}
      {tell === 'abeja' && <g><ellipse cx="6" cy="-12" rx="5" ry="3.500" fill="#f0b62a" stroke="#2a1710" /><path d="M5 -15q-3-6 2-5M8 -15q4-5 2 0" fill="#fff" stroke="#2a1710" strokeWidth=".8" /></g>}
      <rect x="0" y="0" width="24" height="19" rx="8" fill={skin} stroke="#5a3320" strokeWidth="1.600" /><path d="M7 2v9M13 2v9M19 3v8" stroke="#5a3320" strokeWidth="1.400" opacity=".6" />
    </g></g>
  )
}

function Body({ who }: { who: CharacterSpec }) {
  const base = 'M10 132q0-30 28-35l12-4q10 9 20 0l12 4q28 5 28 35z'
  switch (who.top) {
    case 'camisa': return <g><path d={base} fill={who.topColor} /><path d="M48 93l12 16 12-16 5 4-9 18-8-6-8 6-9-18z" fill={who.shirt} /><path d="M60 112v20" stroke="#000" strokeOpacity=".2" strokeWidth="1.500" /></g>
    case 'chaleco': return <g><path d={base} fill={who.shirt} /><path d="M32 99l14-5 14 24 14-24 14 5 4 33H28z" fill={who.topColor} /><g fill="#e0a526"><circle cx="60" cy="122" r="1.800" /><circle cx="60" cy="129" r="1.800" /></g></g>
    case 'delantal': return <g><path d={base} fill={who.shirt} /><path d="M40 106h40l4 26H36z" fill={who.topColor} /><path d="M42 107l7-13M78 107l-7-13" stroke={who.topColor} strokeWidth="4" /></g>
    case 'pelliza': return <g><path d={base} fill={who.topColor} /><path d="M46 94l14 20 14-20 8 3-14 35H52L38 97z" fill="#efe6d2" /><path d="M54 98l6 9 6-9-6 4z" fill={who.shirt} /></g>
  }
}

function Hat({ who }: { who: CharacterSpec }) {
  switch (who.hat) {
    case 'boina': return <g fill={who.hatColor}><path d="M26 38q2-22 36-22 32 0 31 16 0 7-12 7-28-6-55-1z" /><path d="M62 17l2-6" stroke={who.hatColor} strokeWidth="3" /></g>
    case 'pañuelo': return <g><path d="M30 54q-3-39 30-39t30 39q-6-19-15-22-15-4-30 0-9 3-15 22z" fill={who.hatColor} /><g fill="#f7e3b5"><circle cx="46" cy="25" r="1.700" /><circle cx="60" cy="21" r="1.700" /><circle cx="74" cy="25" r="1.700" /><circle cx="37" cy="35" r="1.700" /><circle cx="83" cy="35" r="1.700" /></g></g>
    case 'gorro': return <g fill={who.hatColor} stroke="#c9cec6"><path d="M33 34Q24 8 44 9q16-10 32 0 20 0 11 25z" /><path d="M33 32h54v8q-27-6-54 0z" /></g>
    case 'sombrero': return <g fill={who.hatColor}><path d="M37 32q2-24 23-24t23 24z" /><path d="M14 40q22-13 46-13t46 13q-22-3-46-3t-46 3z" /><path d="M37 28q23-6 46 0v5q-23-5-46 0z" fill="#7a3b22" /></g>
    case 'ninguno': return null
  }
}
