import { lookOf, type Chinos } from '../content/prizes'
import { arrayar } from '../engine'
import { useI18n } from '../i18n/useI18n'
import { useProgress } from '../storage/useProgress'
import { useStored } from '../storage/useStored'

/** Un chino centrado en el origen. */
export const Chino = ({ look: { color, edge } }: { look: Chinos }) => <><circle r="11" fill={color} stroke={edge} strokeWidth="1.300" /><circle r="7.500" fill="none" stroke={edge} strokeWidth=".9" /></>

/** Los cuatro chinos de arrayar para un marcador de 0 a 30. */
export function Coins({ points }: { points: number }) {
  const { t } = useI18n()
  const [{ chinos }] = useStored('settings')
  const look = lookOf('chinos', chinos, useProgress())
  const { coins, count, half } = arrayar(points)
  const gap = 25
  return (
    <svg className="coins" viewBox="0 0 110 62" role="img" aria-label={t.common[half](count)}>
      {coins.map((row, y) => row.map((stack, x) => (
        <g key={`${y}-${x}`} transform={`translate(${55 + (x - (row.length - 1) / 2) * gap} ${coins.length === 1 ? 33 : 18 + y * 27})`}>
          {Array.from({ length: stack }, (_, i) => <g key={i} transform={`translate(${i * 1.5} ${-i * 3})`}><Chino look={look} /></g>)}
        </g>
      )))}
    </svg>
  )
}
