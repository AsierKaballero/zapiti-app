import { useMemo, useState, type CSSProperties } from 'react'
import { factsOf, FACTS, type DossierState } from '../achievements/dossier'
import { href } from '../app/router'
import { CLANS, giftProgress, hasMet, membersOf, type Clan } from '../clans/clans'
import { grow, LEAVES, WIDTH } from '../clans/olive'
import { draw, type Spot } from '../clans/tree'
import { characterOf } from '../content/characters'
import { isUnlocked, JOINS } from '../content/neighbours'
import { useI18n } from '../i18n/useI18n'
import { tierOf } from '../ranking/leagues'
import { useStored } from '../storage/useStored'
import { Icon, Page, Sheet } from '../ui/bits'
import { Retrato } from '../ui/Retrato'

/** Los árboles de las familias: a quién conoces, lo que te han contado y los regalos. */
export function Families() {
  const { t } = useI18n()
  return (
    <Page title={t.clans.title} back={href('logros', 'rivales')}>
      <p className="lead">{t.clans.lead}</p>
      {CLANS.map((clan, i) => <Family key={clan.id} clan={clan} open={i === 0} />)}
    </Page>
  )
}

function Family({ clan, open }: { clan: Clan; open: boolean }) {
  const { t } = useI18n()
  const [dossier] = useStored('dossier')
  const { name, place, story } = t.clans.names[clan.id], all = membersOf(clan), met = all.filter((id) => hasMet(dossier, id))
  return (
    <details className="clan" open={open}>
      <summary><span><h2>{name}</h2><small>{place}. {t.clans.met(met.length, all.length)}</small></span><Icon name="adelante" /></summary>
      <Tree clan={clan} dossier={dossier} />
      <h3>{t.clans.story}</h3>
      <div className="tale">{met.map((id) => <p key={id}>{story[id]}</p>)}{met.length < all.length && <p className="hint">{t.clans.untold(all.length - met.length)}</p>}</div>
      <h3>{t.clans.gifts}</h3>
      <Gifts clan={clan} dossier={dossier} />
    </details>
  )
}

/** La familia, en retratos enmarcados que cuelgan de un olivo. Se toca a alguien para saber más. */
function Tree({ clan, dossier }: { clan: Clan; dossier: DossierState }) {
  const { t } = useI18n()
  const [chosen, setChosen] = useState<Spot | null>(null)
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
          return <li key={s.id} style={at(s.x, s.row)}><button className={hasMet(dossier, s.id) ? 'met' : 'unmet'} onClick={() => setChosen(s)}><span className="frame"><Retrato who={who} label="" /></span><span className="plate"><strong>{who.name}</strong><small>{t.clans.kin[s.kin]}</small></span></button></li>
        })}</ul>
        {couples.map(({ from, to, row }) => <i key={`${row} ${from}`} className="ring" style={at((from + to) / 2, row, 56)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.300 4 11 5 12 6.700 13 5 14.700 4 16.500 4 19 4 21 6 21 8.700c0 3.300-2 6.800-9 11.800z" /></svg></i>)}
      </div>
      <p className="hint">{t.clans.hint}</p>
      {chosen && <Relative {...chosen} dossier={dossier} onClose={() => setChosen(null)} />}
    </>
  )
}
function Relative({ id, kin, dossier, onClose }: Spot & { dossier: DossierState; onClose: () => void }) {
  const { t } = useI18n()
  const [{ rating, best }] = useStored('ranking'), [game] = useStored('game')
  const who = characterOf(id), met = hasMet(dossier, id), open = isUnlocked(id, tierOf({ rating, tier: best }).league)
  return (
    <Sheet title={who.name} onClose={onClose}>
      <div className={`relative ${met ? '' : 'unmet'}`}><Retrato who={who} label="" /><p><strong>{t.clans.kin[kin]}</strong><span>{!open ? t.logros.locked(t.leagues[JOINS[id]].name) : met ? t.clans.file(factsOf(dossier, id).length, FACTS.length) : t.clans.notPlayed}</span></p></div>
      {open && <div className="stack">{!game && <a className="btn primary" href={href('invitar', id)}>{t.clans.invite}</a>}<a className="btn" href={href('logros', 'rivales')}>{t.clans.rival}</a></div>}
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
