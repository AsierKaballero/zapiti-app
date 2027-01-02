import type { CSSProperties, ReactNode } from 'react'
import { prizeOf, worn, type PrizeIds } from '../content/prizes'
import { useAvatar, useOwn } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { useUnlocked } from '../storage/useUnlocked'
import { CORTE, marcoUrl } from './labrado/marcos'
import { MyPortrait } from './MyPortrait'

/** Moldura de un marco para la clase `frame`. El de madera ya lo pone la hoja de estilo. */
export function frameStyle(id: PrizeIds['frame'], width = 16): CSSProperties | undefined {
  const { art } = prizeOf('frame', id)
  return art && { border: `${width}px solid transparent`, borderImage: `url(${marcoUrl(art)}) ${CORTE} / ${width}px`, boxShadow: '0 4px 8px #0005' }
}
/** La moldura que el jugador ha puesto a su retrato. */
export function useMyFrame(width?: number): CSSProperties | undefined {
  const [{ frame }] = useStored('settings')
  return frameStyle(worn('frame', frame, useUnlocked())!, width)
}
/** Tu retrato con un marco. */
export function FramedMe({ frame, width, children }: { frame: PrizeIds['frame']; width?: number; children?: ReactNode }) {
  const me = useAvatar(), own = useOwn()
  return <span className="frame" style={frameStyle(frame, width)}>{children ?? <MyPortrait who={me ?? own} />}</span>
}
