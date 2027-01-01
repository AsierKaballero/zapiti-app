import { dossierOf, FACTS, factsOf, GRADES, isComplete, TELLS_TO_READ, type Fact } from '../achievements/dossier'
import { FEAT_GROUPS, FEAT_IDS, featOf, levelOf } from '../achievements/feats'
import { isReached, MILESTONE_IDS, MILESTONES } from '../achievements/milestones'
import { href } from '../app/router'
import { CHARACTERS, type CharacterSpec } from '../content/characters'
import { isUnlocked, JOINS } from '../content/neighbours'
import { variantsOf } from '../content/places'
import { FAMILY_ORDER, styleOf } from '../content/styles'
import { tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { LEAGUES, tierOf } from '../ranking/leagues'
import { useProgress } from '../storage/useProgress'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'
import { Retrato } from '../ui/Retrato'
import { sayingOf } from './table/voice'
import { Prizes } from './Prizes'

const Pips = ({ n, of }: { n: number; of: number }) => <span className="pips" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} className={i < n ? 'won' : ''} />)}</span>
const upper = (s: string) => s[0].toUpperCase() + s.slice(1)
/** De la familia más fácil a la más difícil y, dentro de cada una, por la liga en que aparecen. */
const league = (who: CharacterSpec) => LEAGUES.findIndex((l) => l.id === JOINS[who.id])
const GROUPS = FAMILY_ORDER.map((family) => ({ family, members: CHARACTERS.filter((c) => styleOf(c).family === family).sort((a, b) => league(a) - league(b)) }))

const TABS = ['jugadas', 'rivales', 'premios'] as const
type Tab = (typeof TABS)[number]

/** Lo conseguido y lo que queda: jugadas con niveles, fichas de los rivales y premios. */
export function Achievements({ tab }: { tab: string }) {
  const { t } = useI18n()
  const progress = useProgress()
  const [dossier] = useStored('dossier')
  const { feats } = progress
  const sum = <T,>(all: readonly T[], of: (x: T) => number) => all.reduce((n, x) => n + of(x), 0)
  const won = sum(FEAT_IDS, (id) => levelOf(id, feats[id])) + sum(MILESTONE_IDS, (id) => Number(isReached(id, progress))) + sum(CHARACTERS, (c) => factsOf(dossier, c.id).length)
  const total = sum(FEAT_IDS, (id) => featOf(id).levels.length) + MILESTONE_IDS.length + CHARACTERS.length * FACTS.length
  const open: Tab = TABS.find((x) => x === tab) ?? 'jugadas'
  return (
    <Page title={t.logros.title} back={href()}>
      <div className="tally"><strong>{t.logros.count(won, total)}</strong><progress value={won / total} aria-label={t.logros.title} /></div>
      <div className="collections">
        <a className="btn" href={href('familias')}><Icon name="olivo" />{t.clans.title}</a>
        <a className="btn" href={href('alacena')}><Icon name="alacena" />{t.souvenirs.title}</a>
        <a className="btn" href={href('cuaderno')}><Icon name="libro" />{t.notebook.title}</a>
      </div>
      <nav className="tabs" aria-label={t.logros.title}>{TABS.map((x) => <a key={x} href={href('logros', x)} aria-current={x === open ? 'page' : undefined}>{t.logros.tabs[x]}</a>)}</nav>
      <p className="lead">{t.logros.leads[open]}</p>
      {open === 'jugadas' && <><Feats /><Milestones /><Marks /></>}
      {open === 'rivales' && GROUPS.map(({ family, members }) => <section key={family} className="family"><h2>{t.families[family]}</h2>{members.map((who) => <File key={who.id} who={who} />)}</section>)}
      {open === 'premios' && <Prizes />}
    </Page>
  )
}

function Feats() {
  const { t } = useI18n()
  const [feats] = useStored('feats'), [wins] = useStored('places')
  const [settings, set] = useStored('settings')
  return <>{FEAT_GROUPS.map((group) => (
    <section key={group}>
      <h2>{t.logros.groups[group]}</h2>
      <ul className="feats">{FEAT_IDS.filter((id) => featOf(id).group === group).map((id) => {
        const { levels, hidden, place } = featOf(id), times = feats[id] ?? 0, level = levelOf(id, times), steps = levels.length > 1, done = level === levels.length
        const { name, how } = t.logros.feats[id], secret = hidden && !level, pinned = settings.pinned === id
        return (
          <li key={id} className={level ? 'won' : ''}>
            <span className="medal" aria-label={steps ? t.logros.level(level) : level ? t.logros.got : t.logros.missing} role="img">{level && steps ? 'I'.repeat(level) : <Icon name={level ? 'hecho' : 'estrella'} />}</span>
            <span className="what">
              <strong>{secret ? t.logros.secret : name}</strong><span>{secret ? t.logros.secretHint : how}</span>
              {place && variantsOf(place).length > 1 && <small>{variantsOf(place).map((v) => `${t.places[v]}: ${wins[v] ?? 0}`).join('. ')}</small>}
              {steps && !done && <progress value={times / levels[level]} aria-label={name} />}
              {steps && <small>{done ? t.logros.top(times) : t.logros.toNext(times, levels[level], level + 1)}</small>}
            </span>
            {!done && !secret && <button className="pin" aria-pressed={pinned} aria-label={t.logros.pin(name)} onClick={() => set({ ...settings, pinned: pinned ? null : id })}><Icon name="chincheta" /></button>}
          </li>
        )
      })}</ul>
    </section>
  ))}</>
}

function Milestones() {
  const { t } = useI18n()
  const progress = useProgress()
  return (
    <section>
      <h2>{t.logros.beyond}</h2>
      <ul className="feats">{MILESTONE_IDS.map((id) => {
        const { need, have } = MILESTONES[id], won = isReached(id, progress), { name, how } = t.logros.milestones[id]
        return (
          <li key={id} className={won ? 'won' : ''}>
            <span className="medal" aria-label={won ? t.logros.got : t.logros.missing} role="img"><Icon name={won ? 'hecho' : 'estrella'} /></span>
            <span className="what"><strong>{name}</strong><span>{how}</span>{!won && need > 1 && <><progress value={have(progress) / need} aria-label={name} /><small>{t.logros.of(have(progress), need)}</small></>}</span>
          </li>
        )
      })}</ul>
    </section>
  )
}

/** Marcas personales: siempre se pueden superar. */
function Marks() {
  const { t } = useI18n()
  const [{ rating, best, bestStreak }] = useStored('ranking')
  const [{ hand }] = useStored('records')
  const [daily] = useStored('daily')
  const marks = [[t.logros.marks.hand, hand], [t.logros.marks.streak, bestStreak], [t.logros.marks.daily, daily.best], [t.logros.marks.league, tierName(t, tierOf({ rating, tier: best }))]] as const
  return <section><h2>{t.logros.marks.title}</h2><dl className="marks">{marks.map(([name, value]) => <div key={name}><dd>{value}</dd><dt>{name}</dt></div>)}</dl></section>
}

/** Ficha de un personaje: se abre para ver lo que sabes y cómo averiguar el resto. */
function File({ who }: { who: CharacterSpec }) {
  const { t, list } = useI18n()
  const [dossier] = useStored('dossier')
  const [{ rating, best }] = useStored('ranking')
  if (!isUnlocked(who.id, tierOf({ rating, tier: best }).league)) {
    return <div className="file locked"><Retrato who={who} label="" /><span><strong>{who.name}</strong><small>{t.logros.locked(t.leagues[JOINS[who.id]].name)}</small></span></div>
  }
  const known = factsOf(dossier, who.id), { games, won, tells, said } = dossierOf(dossier, who.id), { tell, shows } = styleOf(who)
  const grades = GRADES.filter((g) => known.includes(g))
  const text: Record<Fact, string> = { estilo: t.styles[who.id], gesto: `${t.tells[tell]}.`, frase: sayingOf(t, who.id), significado: `${t.logros.means[shows]}.`, victoria: `${t.logros.record(won, games)}.`, solo: t.logros.got }
  const how = (fact: Fact) => (fact === 'significado' ? t.logros.seeAgain(TELLS_TO_READ - tells - said) : t.logros.howTo[fact])
  return (
    <details className="file">
      <summary><Retrato who={who} label="" /><span><strong>{who.name}</strong><small>{grades.length ? upper(list(grades.map((g) => t.logros.grades[g]))) : t.logros.notMet}</small></span><Pips n={known.length} of={FACTS.length} /><Icon name="adelante" /></summary>
      <dl>{FACTS.map((fact) => <div key={fact} className={known.includes(fact) ? 'known' : ''}><dt>{t.logros.facts[fact]}</dt><dd>{known.includes(fact) ? text[fact] : `${how(fact)}.`}</dd></div>)}</dl>
      {isComplete(dossier, who.id) && <p className="mate"><a href={href()}>{t.logros.canPartner}</a></p>}
    </details>
  )
}
