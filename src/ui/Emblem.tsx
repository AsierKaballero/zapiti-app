import { prizeOf, worn, type Emblem as Look, type PrizeIds } from '../content/prizes'
import { useI18n } from '../i18n/useI18n'
import { useStored } from '../storage/useStored'
import { useUnlocked } from '../storage/useUnlocked'
import { emblemaUrl } from './labrado/emblemas'

export const EmblemArt = ({ id, label = '' }: { id: PrizeIds['emblem']; label?: string }) => <img className="emblem" src={emblemaUrl(prizeOf('emblem', id) as Look)} width="96" height="96" alt={label} />

/** El emblema que el jugador lleva junto a su nombre, si lleva alguno. */
export function MyEmblem() {
  const { t } = useI18n(), [{ emblem }] = useStored('settings'), on = worn('emblem', emblem, useUnlocked())
  return on && <EmblemArt id={on} label={t.prizes.names.emblem[on]} />
}
