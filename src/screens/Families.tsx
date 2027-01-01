import { factsOf, FACTS, type DossierState } from '../achievements/dossier'
import { href } from '../app/router'
import { CLANS, giftProgress, hasMet, membersOf, type Clan, type Kin } from '../clans/clans'
import { characterOf, type CharacterId } from '../content/characters'
import { isUnlocked, JOINS } from '../content/neighbours'
import { useI18n } from '../i18n/useI18n'
import { tierOf } from '../ranking/leagues'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'
import { Retrato } from '../ui/Retrato'

/** Los árboles de las familias: a quién conoces, lo que te han contado y los regalos. */
export function Families() {
  const { t } = useI18n()
  return (
    <Page title={t.clans.title} back={href('logros', 'rivales')}>
      <p className="lead">{t.clans.lead}</p>
      {CLANS.map((clan) => <Family key={clan.id} clan={clan} />)}
    </Page>
  )
}

function Family({ clan }: { clan: Clan }) {
  const { t } = useI18n()
  const [dossier] = useStored('dossier')
  const { name, place, story } = t.clans.names[clan.id], all = membersOf(clan), met = all.filter((id) => hasMet(dossier, id))
  return (
    <section className="clan">
      <header><h2>{name}</h2><p>{place}. {t.clans.met(met.length, all.length)}</p></header>
      <ol className="tree">{clan.tree.map((row, i) => <li key={i}><ul>{row.map((m) => <Relative key={m.id} {...m} dossier={dossier} />)}</ul></li>)}</ol>
      <h3>{t.clans.story}</h3>
      <div className="story">{met.map((id) => <p key={id}>{story[id]}</p>)}{met.length < all.length && <p className="hint">{t.clans.untold(all.length - met.length)}</p>}</div>
      <h3>{t.clans.gifts}</h3>
      <Gifts clan={clan} dossier={dossier} />
    </section>
  )
}
function Relative({ id, kin, dossier }: { id: CharacterId; kin: Kin; dossier: DossierState }) {
  const { t } = useI18n()
  const [{ rating, best }] = useStored('ranking'), [game] = useStored('game')
  const who = characterOf(id), met = hasMet(dossier, id), open = isUnlocked(id, tierOf({ rating, tier: best }).league)
  return (
    <li className={met ? 'met' : 'unmet'}>
      <Retrato who={who} label="" />
      <strong>{who.name}</strong>
      <span>{t.clans.kin[kin]}</span>
      <small>{!open ? t.logros.locked(t.leagues[JOINS[id]].name) : met ? t.clans.file(factsOf(dossier, id).length, FACTS.length) : t.clans.notPlayed}</small>
      {open && !game && <a className="chip" href={href('invitar', id)}>{t.clans.invite}</a>}
    </li>
  )
}

function Gifts({ clan, dossier }: { clan: Clan; dossier: DossierState }) {
  const { t } = useI18n()
  const [settings, set] = useStored('settings')
  return (
    <ul className="feats">{clan.gifts.map(({ id, at }) => {
      const { have, need } = giftProgress(clan, at, dossier), won = have >= need, { name, what } = t.clans.giftNames[id], out = !settings.putAway.includes(id)
      return (
        <li key={id} className={won ? 'won' : ''}>
          <span className="medal" role="img" aria-label={won ? t.logros.got : t.logros.missing}><Icon name={won ? 'hecho' : 'estrella'} /></span>
          <span className="what"><strong>{name}</strong><span>{what}</span>{!won && <><progress value={have / need} aria-label={name} /><small>{t.clans.goals[at]}. {t.logros.of(have, need)}</small></>}</span>
          {won && <button className="chip" aria-pressed={out} onClick={() => set({ ...settings, putAway: out ? [...settings.putAway, id] : settings.putAway.filter((x) => x !== id) })}>{out ? t.clans.putAway : t.clans.takeOut}</button>}
        </li>
      )
    })}</ul>
  )
}
