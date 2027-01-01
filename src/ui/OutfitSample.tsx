import type { PrizeIds } from '../content/prizes'
import { useAvatar } from '../storage/useAvatar'
import { Icon } from './bits'
import { Retrato } from './Retrato'

const FOTOS = import.meta.glob<string>('./atuendos/*.webp', { query: '?url', import: 'default', eager: true })

/** El atuendo en un maniquí; la ropa de siempre, en tu personaje. Se rehacen con `npm run retratos -- atuendos`. */
export function OutfitSample({ id }: { id: PrizeIds['outfit'] }) {
  const me = useAvatar()
  if (id !== 'propio') return <img className="portrait" src={FOTOS[`./atuendos/${id}.webp`]} width="320" height="352" alt="" loading="lazy" />
  return me ? <Retrato who={me} label="" /> : <Icon name="perfil" />
}
