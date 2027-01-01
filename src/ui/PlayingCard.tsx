import { lookOf, type Back } from '../content/prizes'
import { parseCard, type CardId } from '../engine'
import { cardName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { useProgress } from '../storage/useProgress'
import { useStored } from '../storage/useStored'
import { dorso, naipe } from './naipes'

const dibujos = new Map<CardId | Back, { __html: string }>()
function dibujo(de: CardId | Back) {
  let d = dibujos.get(de)
  if (!d) {
    if (typeof de === 'string') { const { rank, suit } = parseCard(de); d = { __html: naipe(rank, suit) } } else d = { __html: dorso(de) }
    dibujos.set(de, d)
  }
  return d
}

export function PlayingCard({ card, className = '' }: { card: CardId; className?: string }) {
  const { t } = useI18n()
  return <svg className={`card ${className}`} viewBox="0 0 100 154" role="img" aria-label={cardName(t, card)} dangerouslySetInnerHTML={dibujo(card)} />
}

/** Carta boca abajo, con el reverso elegido o con el que se pida. */
export function CardBack({ back, className = '' }: { back?: Back; className?: string }) {
  const [{ back: chosen }] = useStored('settings')
  const look = lookOf('back', chosen, useProgress())
  return <svg className={`card ${className}`} viewBox="0 0 100 154" aria-hidden="true" dangerouslySetInnerHTML={dibujo(back ?? look)} />
}
