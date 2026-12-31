import type { Seat, SenaId } from '../engine'

interface ActiveSena { id: number; sena: SenaId; until: number }

/**
 * Señas y miradas. Cada asiento mira como mucho a otro, y una seña solo llega
 * a quien esté mirando a su autor mientras dura. No hay forma de preguntar
 * «qué señas hay en la mesa»: así tampoco la interfaz puede enseñarlas.
 */
export class SenaChannel {
  private gaze: (Seat | null)[]
  private active: (ActiveSena | null)[]
  private nextId = 1

  constructor(players: number) {
    this.gaze = Array(players).fill(null)
    this.active = Array(players).fill(null)
  }

  look(observer: Seat, target: Seat | null): void {
    this.gaze[observer] = target === observer ? null : target
  }

  gazeOf(observer: Seat): Seat | null {
    return this.gaze[observer]
  }

  isMutual(a: Seat, b: Seat): boolean {
    return this.gaze[a] === b && this.gaze[b] === a
  }

  /** Quiénes miran a un asiento. Las miradas, a diferencia de las señas, se notan. */
  watchersOf(seat: Seat): Seat[] {
    return this.gaze.flatMap((target, observer) => (target === seat ? [observer] : []))
  }

  /** Devuelve el número de la seña, para saber después quién la vio. */
  emit(from: Seat, sena: SenaId, until: number): number {
    this.active[from] = { id: this.nextId, sena, until }
    return this.nextId++
  }

  /** Adelanta o retrasa el final de la seña que se está haciendo. */
  endAt(seat: Seat, until: number): void {
    const a = this.active[seat]
    if (a) this.active[seat] = { ...a, until }
  }

  /** Seña que un asiento está haciendo ahora mismo (solo para él). */
  own(seat: Seat, now: number): ActiveSena | null {
    const a = this.active[seat]
    return a && a.until > now ? a : null
  }

  /** Lo que percibe `observer` en este instante: la seña de quien mira, o nada. */
  perceive(observer: Seat, now: number): ({ from: Seat } & ActiveSena) | null {
    const from = this.gaze[observer]
    if (from === null) return null
    const a = this.own(from, now)
    return a && { from, ...a }
  }

  clear(): void {
    this.active.fill(null)
  }
}
