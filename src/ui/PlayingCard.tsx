import { lookOf, type Back } from '../content/prizes'
import { parseCard, type CardId } from '../engine'
import { cardName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { useStored } from '../storage/useStored'
import { useUnlocked } from '../storage/useUnlocked'
import { useSierraCards } from '../storage/useDeck'
import { reversoUrl } from './labrado/reversos'
import { naipe, type Serie } from './naipes'

/** Canto redondeado de la carta plana: la luz da arriba y a la izquierda, y abajo queda en sombra. */
const BISEL = '<g fill="none" stroke-width="1.600"><path d="M.8 148V8Q.8 .8 8 .8H92" stroke="#fff"/><path d="M99.200 6V146Q99.200 153.200 92 153.200H8" stroke="#c9ad74"/></g>'
const dibujos = new Map<string, { __html: string }>()
function dibujo(card: CardId, serie: Serie) {
  const clave = `${serie} ${card}`
  let d = dibujos.get(clave)
  if (!d) { const { rank, suit } = parseCard(card); d = { __html: naipe(rank, suit, serie) + BISEL }; dibujos.set(clave, d) }
  return d
}

/** Carta boca arriba, con la baraja elegida o con la que se pida. */
export function PlayingCard({ card, serie, className = '' }: { card: CardId; serie?: Serie; className?: string }) {
  const { t } = useI18n(), sierra = useSierraCards()
  return <svg className={`card ${className}`} viewBox="0 0 100 154" role="img" aria-label={cardName(t, card)} dangerouslySetInnerHTML={dibujo(card, serie ?? (sierra.includes(card) ? 'sierra' : 'comun'))} />
}

/** Carta boca abajo, con el reverso elegido o con el que se pida. */
export function CardBack({ back, className = '' }: { back?: Back; className?: string }) {
  const [{ back: chosen }] = useStored('settings')
  const look = lookOf('back', chosen, useUnlocked())
  return <img className={`card ${className}`} src={reversoUrl(back ?? look)} width="100" height="154" alt="" />
}
