import { lookOf, type Back } from '../content/prizes'
import { parseCard, type CardId } from '../engine'
import { cardName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { useProgress } from '../storage/useProgress'
import { useStored } from '../storage/useStored'
import { useGifts } from '../storage/useGifts'
import { reversoUrl } from './labrado/reversos'
import { naipe, naipeAntiguo } from './naipes'

const dibujos = new Map<string, { __html: string }>()
function dibujo(card: CardId, antigua: boolean) {
  const clave = antigua ? `antigua ${card}` : card
  let d = dibujos.get(clave)
  if (!d) { const { rank, suit } = parseCard(card); d = { __html: (antigua ? naipeAntiguo : naipe)(rank, suit) }; dibujos.set(clave, d) }
  return d
}

export function PlayingCard({ card, className = '' }: { card: CardId; className?: string }) {
  const { t } = useI18n(), gifts = useGifts()
  return <svg className={`card ${className}`} viewBox="0 0 100 154" role="img" aria-label={cardName(t, card)} dangerouslySetInnerHTML={dibujo(card, gifts.some((g) => g.cards?.includes(card)))} />
}

/** Carta boca abajo, con el reverso elegido o con el que se pida. */
export function CardBack({ back, className = '' }: { back?: Back; className?: string }) {
  const [{ back: chosen }] = useStored('settings')
  const look = lookOf('back', chosen, useProgress())
  return <img className={`card ${className}`} src={reversoUrl(back ?? look)} width="100" height="154" alt="" />
}
