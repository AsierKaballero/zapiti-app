import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { FACTS, factsOf, knows, type DossierState } from '../achievements/dossier'
import { href, swap } from '../app/router'
import { CLANS, giftProgress, hasMet, kinOf, membersOf, type Clan, type ClanId } from '../clans/clans'
import { grow, LEAVES, WIDTH } from '../clans/olive'
import { draw } from '../clans/tree'
import { characterOf, type CharacterId } from '../content/characters'
import { isUnlocked, JOINS } from '../content/neighbours'
import { useI18n } from '../i18n/useI18n'
import { tierOf, type LeagueId } from '../ranking/leagues'
import { useStored } from '../storage/useStored'
import { Icon, Page, Sheet } from '../ui/bits'
import { Facts } from '../ui/Facts'
import { Retrato } from '../ui/Retrato'
import { useSwipe } from '../ui/useSwipe'
import { souvenirOf } from './Cupboard'

const go = (clan: ClanId, person?: CharacterId) => swap('familias', clan, ...(person ? [person] : []))
/** La familia que se abre si no se pide otra: la primera en la que aún hay a quién conocer. */
const nextFamily = (dossier: DossierState, league: LeagueId): Clan => CLANS.find((c) => membersOf(c).some((id) => isUnlocked(id, league) && !hasMet(dossier, id))) ?? CLANS[0]
const useLeague = (): LeagueId => { const [{ rating, best }] = useStored('ranking'); return tierOf({ rating, tier: best }).league }

/** Los árboles de las familias, de una en una: a quién conoces, lo que te han contado y los regalos. */
export function Families({ clan: wanted, person }: { clan: string; person: string }) {
  const { t } = useI18n()
  const [dossier] = useStored('dossier'), league = useLeague()
  const [first] = useState(() => nextFamily(dossier, league))
  const at = Math.max(0, CLANS.findIndex((c) => c.id === (wanted || first.id))), clan = CLANS[at]
  const step = (n: number) => { const next = CLANS[at + n]; if (next) go(next.id) }
  const swipe = useSwipe(step)
  return (
    <Page title={t.clans.title} back={href('logros', 'rivales')}>
      <p className="lead">{t.clans.lead}</p>
      <FamilyBar current={clan} dossier={dossier} />
      <div {...swipe}><Family key={clan.id} clan={clan} person={person} dossier={dossier} onStep={step} first={at === 0} last={at === CLANS.length - 1} /></div>
    </Page>
  )
}

/** Todas las familias a la vista, con lo que llevas de cada una. */
function FamilyBar({ current, dossier }: { current: Clan; dossier: DossierState }) {
  const { t } = useI18n()
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = bar.current, on = el?.querySelector<HTMLElement>('[aria-current]')
    if (el && on) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2 })
  }, [current])
  return (
    <nav className="families" aria-label={t.clans.title} ref={bar}>{CLANS.map((clan) => {
      const all = membersOf(clan), met = all.filter((id) => hasMet(dossier, id)), face = met[0] ?? all[0]
      return (
        <a key={clan.id} href={href('familias', clan.id)} aria-current={clan === current ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go(clan.id) }}>
          <span className={`crest ${met.length ? '' : 'unmet'}`} style={{ '--done': `${(met.length / all.length) * 100}%` } as CSSProperties}><span><Retrato who={characterOf(face)} label="" /></span></span>
          <strong>{t.clans.names[clan.id].short}</strong><small>{t.logros.of(met.length, all.length)}</small>
        </a>
      )
    })}</nav>
  )
}

function Family({ clan, person, dossier, onStep, first, last }: { clan: Clan; person: string; dossier: DossierState; onStep: (n: number) => void; first: boolean; last: boolean }) {
  const { t } = useI18n()
  const { name, place, story } = t.clans.names[clan.id], all = membersOf(clan), met = all.filter((id) => hasMet(dossier, id)), chosen = all.find((id) => id === person)
  return (
    <section className="clan">
      <header>
        <button className="icon-btn" disabled={first} onClick={() => onStep(-1)} aria-label={t.clans.previous}><Icon name="atras" /></button>
        <span><h2>{name}</h2><small>{place}. {t.clans.met(met.length, all.length)}</small></span>
        <button className="icon-btn" disabled={last} onClick={() => onStep(1)} aria-label={t.clans.next}><Icon name="adelante" /></button>
      </header>
      <Tree clan={clan} dossier={dossier} />
      <h3>{t.clans.story}</h3>
      <div className="tale">{met.map((id) => <p key={id}>{story[id]}</p>)}{met.length < all.length && <p className="hint">{t.clans.untold(all.length - met.length)}</p>}</div>
      <h3>{t.clans.gifts}</h3>
      <Gifts clan={clan} dossier={dossier} />
      {chosen && <Relative clan={clan} id={chosen} dossier={dossier} />}
    </section>
  )
}

/** La familia, en retratos enmarcados que cuelgan de un olivo. Se toca a alguien para saber más. */
function Tree({ clan, dossier }: { clan: Clan; dossier: DossierState }) {
  const { t } = useI18n(), league = useLeague()
  const [{ spots, couples }, olive] = useMemo(() => { const drawing = draw(clan); return [drawing, grow(drawing)] }, [clan])
  const at = (x: number, row: number, down = 0) => { const p = olive.spotAt(x, row); return { left: `${(p.x / WIDTH) * 100}%`, top: `${((p.y + down) / olive.height) * 100}%` } }
  return (
    <>
      <div className="tree" style={{ aspectRatio: `${WIDTH} / ${olive.height}`, '--frame': `${(olive.frame / WIDTH) * 100}%` } as CSSProperties}>
        <svg viewBox={`0 0 ${WIDTH} ${olive.height}`} aria-hidden="true">
          <path className="ground" d={`M0 ${olive.height - 34}Q${WIDTH / 2} ${olive.height - 62} ${WIDTH} ${olive.height - 34}V${olive.height}H0Z`} />
          {olive.crown.map(({ x, y, rx, ry }) => <ellipse key={`${x} ${y}`} cx={x} cy={y} rx={rx} ry={ry} />)}
          {olive.leaves.map((d, i) => <path key={LEAVES[i]} d={d} fill={LEAVES[i]} />)}
          <path className="fruit" d={olive.olives} />
          <path className="wood" d={olive.trunk} />
          {olive.branches.map(({ d, thick }) => <path key={d} className="branch" d={d} strokeWidth={thick} />)}
        </svg>
        <ul>{spots.map((s) => {
          const who = characterOf(s.id)
          return <li key={s.id} style={at(s.x, s.row)}><button className={hasMet(dossier, s.id) ? 'met' : 'unmet'} onClick={() => go(clan.id, s.id)}><span className="frame"><Retrato who={who} label="" /></span><Progress id={s.id} dossier={dossier} open={isUnlocked(s.id, league)} /><span className="plate"><strong>{who.name}</strong><small>{t.clans.kin[s.kin]}</small></span></button></li>
        })}</ul>
        {couples.map(({ from, to, row }) => <i key={`${row} ${from}`} className="ring" style={at((from + to) / 2, row, 56)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.300 4 11 5 12 6.700 13 5 14.700 4 16.500 4 19 4 21 6 21 8.700c0 3.300-2 6.800-9 11.800z" /></svg></i>)}
      </div>
      <p className="hint">{t.clans.hint}</p>
    </>
  )
}
/** Lo que llevas de alguien: su liga, si aún no ha aparecido, o los datos de su ficha. */
function Progress({ id, dossier, open }: { id: CharacterId; dossier: DossierState; open: boolean }) {
  const { t } = useI18n()
  const n = factsOf(dossier, id).length
  if (!open) return <span className="extent far">{t.leagues[JOINS[id]].name}</span>
  return <span className={`extent ${n === FACTS.length ? 'full' : ''}`}>{n === FACTS.length ? <Icon name="hecho" /> : `${n}/${FACTS.length}`}</span>
}

/** La ficha de un pariente, que se abre según lo descubres. Desde ella se pasa a los demás. */
function Relative({ clan, id, dossier }: { clan: Clan; id: CharacterId; dossier: DossierState }) {
  const { t } = useI18n()
  const [game] = useStored('game'), open = isUnlocked(id, useLeague())
  const all = membersOf(clan), at = all.indexOf(id), step = (n: number) => { const next = all[at + n]; if (next) go(clan.id, next) }, swipe = useSwipe(step)
  const who = characterOf(id), met = hasMet(dossier, id), won = knows(dossier, id, 'victoria'), { name, note } = t.souvenirs.items[id]
  return (
    <Sheet title={who.name} onClose={() => go(clan.id)}>
      <div className="stack person" {...swipe}>
        <div className={`relative ${met ? '' : 'unmet'}`}>
          <button className="icon-btn" disabled={at === 0} onClick={() => step(-1)} aria-label={t.clans.previous}><Icon name="atras" /></button>
          <span className="frame"><Retrato who={who} label="" /></span>
          <p><strong>{t.clans.kin[kinOf(clan, id)]}</strong><span>{t.clans.names[clan.id].place}</span><span>{open ? t.clans.file(factsOf(dossier, id).length, FACTS.length) : t.logros.locked(t.leagues[JOINS[id]].name)}</span></p>
          <button className="icon-btn" disabled={at === all.length - 1} onClick={() => step(1)} aria-label={t.clans.next}><Icon name="adelante" /></button>
        </div>
        {met && <p className="told">{t.clans.names[clan.id].story[id]}</p>}
        {open && <Facts who={who} />}
        {open && <div className={`keepsake ${won ? 'won' : ''}`}><img src={souvenirOf(id)} alt="" /><p>{won ? <><strong>{name}</strong><span>{note}</span></> : <span>{t.souvenirs.locked(who.name)}</span>}</p></div>}
        {open && !game && <a className="btn primary" href={href('invitar', id)}>{t.clans.invite}</a>}
      </div>
    </Sheet>
  )
}

function Gifts({ clan, dossier }: { clan: Clan; dossier: DossierState }) {
  const { t } = useI18n()
  const [settings, set] = useStored('settings')
  return (
    <ul className="feats">{clan.gifts.map(({ id, at, prize }) => {
      const { have, need } = giftProgress(clan, at, dossier), won = have >= need, { name, what } = t.clans.giftNames[id], out = !settings.putAway.includes(id)
      return (
        <li key={id} className={won ? 'won' : ''}>
          <span className="medal" role="img" aria-label={won ? t.logros.got : t.logros.missing}><Icon name={won ? 'hecho' : 'estrella'} /></span>
          <span className="what"><strong>{name}</strong><span>{what}</span>{!won && <><progress value={have / need} aria-label={name} /><small>{t.clans.goals[at]}. {t.logros.of(have, need)}</small></>}</span>
          {won && prize && <a className="chip" href={href('logros', 'premios')}>{t.clans.wear}</a>}
          {won && !prize && <button className="chip" aria-pressed={out} onClick={() => set({ ...settings, putAway: out ? [...settings.putAway, id] : settings.putAway.filter((x) => x !== id) })}>{out ? t.clans.putAway : t.clans.takeOut}</button>}
        </li>
      )
    })}</ul>
  )
}
