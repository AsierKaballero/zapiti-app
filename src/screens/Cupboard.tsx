import { knows } from '../achievements/dossier'
import { href } from '../app/router'
import { CHARACTERS, type CharacterId } from '../content/characters'
import { isUnlocked, JOINS } from '../content/neighbours'
import { useI18n } from '../i18n/useI18n'
import { tierOf } from '../ranking/leagues'
import { useStored } from '../storage/useStored'
import { Page } from '../ui/bits'

const PHOTOS = import.meta.glob<string>('../ui/recuerdos/*.webp', { query: '?url', import: 'default', eager: true })
/** Se rehacen con `npm run recuerdos`. */
export const souvenirOf = (id: CharacterId) => PHOTOS[`../ui/recuerdos/${id}.webp`]

/** La alacena: un recuerdo de cada vecino, desde la primera vez que le ganas. */
export function Cupboard() {
  const { t } = useI18n()
  const [dossier] = useStored('dossier'), [{ rating, best }] = useStored('ranking')
  const league = tierOf({ rating, tier: best }).league, won = CHARACTERS.filter((c) => knows(dossier, c.id, 'victoria'))
  return (
    <Page title={t.souvenirs.title} back={href('logros')}>
      <p className="lead">{t.souvenirs.lead} {t.souvenirs.count(won.length, CHARACTERS.length)}.</p>
      <ul className="cupboard">{CHARACTERS.map((who) => {
        const has = won.includes(who), { name, note } = t.souvenirs.items[who.id]
        return (
          <li key={who.id} className={has ? 'won' : ''}>
            <span className="shelf"><img src={souvenirOf(who.id)} alt="" loading="lazy" /></span>
            {has ? <><strong>{name}</strong><small>{who.name}</small><p>{note}</p></>
              : <small>{isUnlocked(who.id, league) ? t.souvenirs.locked(who.name) : t.logros.locked(t.leagues[JOINS[who.id]].name)}</small>}
          </li>
        )
      })}</ul>
    </Page>
  )
}
