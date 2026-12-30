import { parseCard, type CardId } from '../engine'
import { cardName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { dorso, naipe } from './naipes'

const dibujos = new Map<string, { __html: string }>()
function dibujo(id: CardId | 'dorso') {
  let d = dibujos.get(id)
  if (!d) { const c = id === 'dorso' ? null : parseCard(id); dibujos.set(id, d = { __html: c ? naipe(c.rank, c.suit) : dorso() }) }
  return d
}

export function PlayingCard({ card, className = '' }: { card: CardId; className?: string }) {
  const { t } = useI18n()
  return <svg className={`card ${className}`} viewBox="0 0 100 154" role="img" aria-label={cardName(t, card)} dangerouslySetInnerHTML={dibujo(card)} />
}

export function CardBack({ className = '' }: { className?: string }) {
  return <svg className={`card ${className}`} viewBox="0 0 100 154" aria-hidden="true" dangerouslySetInnerHTML={dibujo('dorso')} />
}
