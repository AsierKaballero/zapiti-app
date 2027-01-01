import { href } from '../app/router'
import { NOTEBOOK } from '../content/notebook'
import { useI18n } from '../i18n/useI18n'
import { hasReached, LEAGUES, tierOf, type LeagueId } from '../ranking/leagues'
import { useStored } from '../storage/useStored'
import { Page } from '../ui/bits'

const PHOTOS = import.meta.glob<string>('../ui/cuaderno/*.webp', { query: '?url', import: 'default', eager: true })
const photoOf = (league: LeagueId) => PHOTOS[`../ui/cuaderno/${league}.webp`]

/** Cuaderno de la Sierra: una página por liga, que se abre al llegar a ella. */
export function Notebook() {
  const { t } = useI18n()
  const [{ rating, best }] = useStored('ranking')
  const top = tierOf({ rating, tier: best }).league
  return (
    <Page title={t.notebook.title} back={href('logros')}>
      <p className="lead">{t.notebook.lead}</p>
      <ol className="notebook">{LEAGUES.map(({ id }) => {
        const open = hasReached(id, top), { title, body } = t.notebook.pages[id], { source } = NOTEBOOK[id], league = t.leagues[id].name
        return (
          <li key={id} className={open ? '' : 'locked'}>
            <img src={photoOf(id)} alt="" width="720" height="405" loading="lazy" />
            {open ? <div><small>{t.notebook.league(league)}</small><h2>{title}</h2><p>{body}</p><a href={source.url} target="_blank" rel="noreferrer">{t.notebook.source(source.name)}</a></div>
              : <div><p>{t.notebook.locked(league)}</p></div>}
          </li>
        )
      })}</ol>
    </Page>
  )
}
