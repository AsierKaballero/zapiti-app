import { useEffect, useRef } from 'react'
import type { PlaceId } from '../../content/places'
import { strength } from '../../engine'
import { hush, play, setSound, startAmbience, stopAmbience, vibrate } from '../../sound/sound'
import { useStored } from '../../storage/useStored'
import { brilliant, finale, tension, type TableSnapshot } from '../../table'

/** Una carta que toca la mesa: cuanto mejor es, más pesa. */
export const hitForce = (power: number) => (power / 14) ** 2

/** Pone sonido a lo que pasa en la mesa. En 3D, el golpe lo da la escena cuando la carta llega al tapete. */
export function useTableSound(snap: TableSnapshot, place: PlaceId, flat: boolean, paused: boolean) {
  const [{ sound, vibration }] = useStored('settings')
  const { view, shownRound, bubbles } = snap
  const indoor = place === 'bar' || place === 'boiga'
  const on = useRef({ sound, vibration })
  useEffect(() => { on.current = { sound, vibration }; setSound(sound) }, [sound, vibration])
  useEffect(() => { if (sound) startAmbience(indoor ? 'bar' : 'campo'); return stopAmbience }, [sound, indoor])
  useEffect(() => { hush(paused ? 1 : tension(view) / 3) }, [view, paused])

  const hit = (power: number, mine: boolean) => { play('golpe', hitForce(power)); if (mine && on.current.vibration) vibrate(8 + Math.round(hitForce(power) * 22)) }

  const dealt = `${view.handNumber}|${view.mano}`
  useEffect(() => { play('baraja') }, [dealt])

  const played = shownRound.plays.length ? shownRound.plays[shownRound.plays.length - 1] : null
  const card = played?.card
  useEffect(() => {
    if (!card || !played) return
    play('roce')
    const wow = brilliant(shownRound)
    const timers = [flat && setTimeout(() => hit(strength(card), played.seat === 0), 160), wow && setTimeout(() => play('murmullo', 1), flat ? 260 : 900)]
    return () => timers.forEach((x) => x && clearTimeout(x))
    // Solo cuando cae una carta nueva.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card])

  const cry = bubbles.find((b) => 'bet' in b)?.id
  useEffect(() => { if (cry) { play('nudillos'); if (on.current.vibration) vibrate([18, 40, 18]) } }, [cry])

  const ended = view.result ? `${view.handNumber}|${view.phase}` : null
  useEffect(() => {
    if (!ended || !view.result?.points) return
    const end = finale(view)
    const timers = [setTimeout(() => play('chinos', view.result!.points / 9), 350)]
    if (end?.force) timers.push(setTimeout(() => play(end.winner === 0 ? 'aplauso' : 'lamento', end.force), 500))
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended])

  return hit
}
