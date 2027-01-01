import { useMemo, useState, type CSSProperties } from 'react'
import { factsOf, FACTS, type DossierState } from '../achievements/dossier'
import { href } from '../app/router'
import { CLANS, giftProgress, hasMet, membersOf, type Clan } from '../clans/clans'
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

/** Alto de cada generación, y dónde quedan en ella el centro del retrato y el final del texto. */
const ROW = 188, FACE = 82, FOOT = 184, BUS = 8
/** El árbol en franjas de abuelos, hijos y nietos. Cada rama tiene su color y se toca a alguien para saber más. */
function Tree({ clan, dossier }: { clan: Clan; dossier: DossierState }) {
  const { t } = useI18n()
  const [chosen, setChosen] = useState<Spot | null>(null)
  const { spots, couples, links, rows, columns } = useMemo(() => draw(clan), [clan])
  return (
    <>
      <div className="tree" style={{ height: rows * ROW, '--columns': columns } as CSSProperties}>
        {t.clans.rows.slice(0, rows).map((label, i) => <div key={label} className="band" style={{ top: i * ROW, height: ROW }}>{label}</div>)}
        <svg viewBox={`0 0 100 ${rows * ROW}`} preserveAspectRatio="none" aria-hidden="true">
          {couples.map(({ from, to, row, line }) => <path key={`${row}${from}`} data-line={line ?? undefined} d={`M${from * 100} ${row * ROW + FACE}H${to * 100}`} />)}
          {links.map(({ from, to, line }) => { const top = from.row * ROW + (from.couple ? FACE : FOOT), bus = (from.row + 1) * ROW + BUS; return <path key={to + from.row} data-line={line} d={`M${from.x * 100} ${top}V${bus}H${to * 100}V${bus + FACE - BUS}`} /> })}
        </svg>
        {couples.map(({ from, to, row, line }) => <i key={`${row}${from}`} className="ring" data-line={line ?? undefined} style={{ left: `${(from + to) * 50}%`, top: row * ROW + FACE }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.300 4 11 5 12 6.700 13 5 14.700 4 16.500 4 19 4 21 6 21 8.700c0 3.300-2 6.800-9 11.800z" /></svg></i>)}
        <ul>{spots.map((s) => {
          const who = characterOf(s.id)
          return <li key={s.id} style={{ left: `${s.x * 100}%`, top: s.row * ROW }}><button className={hasMet(dossier, s.id) ? 'met' : 'unmet'} data-line={s.line ?? undefined} onClick={() => setChosen(s)}><span className="face"><Retrato who={who} label="" /></span><strong>{who.name}</strong><small>{t.clans.kin[s.kin]}</small></button></li>
        })}</ul>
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
