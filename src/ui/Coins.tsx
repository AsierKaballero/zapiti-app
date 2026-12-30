import { arrayar } from '../engine'
import { useI18n } from '../i18n/useI18n'

/** Las cuatro monedas de arrayar para un marcador de 0 a 30. */
export function Coins({ points }: { points: number }) {
  const { t } = useI18n()
  const { coins, count, half } = arrayar(points)
  const gap = 25
  return (
    <svg className="coins" viewBox="0 0 110 62" role="img" aria-label={t.common[half](count)}>
      {coins.map((row, y) => row.map((stack, x) => (
        <g key={`${y}-${x}`} transform={`translate(${55 + (x - (row.length - 1) / 2) * gap} ${coins.length === 1 ? 33 : 18 + y * 27})`}>
          {Array.from({ length: stack }, (_, i) => <g key={i} transform={`translate(${i * 1.5} ${-i * 3})`}><circle r="11" fill="#d9a21b" stroke="#7a5208" strokeWidth="1.300" /><circle r="7.500" fill="none" stroke="#7a5208" strokeWidth=".9" /></g>)}
        </g>
      )))}
    </svg>
  )
}
