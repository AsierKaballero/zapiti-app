import { dossierOf, FACTS, factsOf, TELLS_TO_READ, type Fact } from '../achievements/dossier'
import { FEAT_IDS, FEATS, levelOf } from '../achievements/feats'
import { href } from '../app/router'
import { CHARACTERS, type CharacterSpec } from '../content/characters'
import { isUnlocked, JOINS } from '../content/neighbours'
import { FAMILY_ORDER, styleOf } from '../content/styles'
import { useI18n } from '../i18n/useI18n'
import { LEAGUES, tierOf } from '../ranking/leagues'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'
import { Retrato } from '../ui/Retrato'
import { sayingOf } from './table/voice'
import { Prizes } from './Prizes'

const Pips = ({ n, of }: { n: number; of: number }) => <span className="pips" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} className={i < n ? 'won' : ''} />)}</span>
/** De la familia más fácil a la más difícil y, dentro de cada una, por la liga en que aparecen. */
const league = (who: CharacterSpec) => LEAGUES.findIndex((l) => l.id === JOINS[who.id])
const GROUPS = FAMILY_ORDER.map((family) => ({ family, members: CHARACTERS.filter((c) => styleOf(c).family === family).sort((a, b) => league(a) - league(b)) }))

/** Lo conseguido y lo que queda: jugadas con niveles, fichas de los rivales y premios. */
export function Achievements() {
  const { t } = useI18n()
  const [feats] = useStored('feats')
  const [dossier] = useStored('dossier')
  const won = FEAT_IDS.reduce((n, id) => n + levelOf(id, feats[id]), 0) + CHARACTERS.reduce((n, c) => n + factsOf(dossier, c.id).length, 0)
  const total = FEAT_IDS.reduce((n, id) => n + FEATS[id].levels.length, 0) + CHARACTERS.length * FACTS.length
  return (
    <Page title={t.logros.title} back={href()}>
      <p className="lead">{t.logros.lead}</p>
      <div className="tally"><strong>{t.logros.count(won, total)}</strong><progress value={won / total} aria-label={t.logros.title} /></div>
      <section>
        <h2>{t.logros.plays}</h2>
        <ul className="feats">{FEAT_IDS.map((id) => {
          const { levels } = FEATS[id], times = feats[id] ?? 0, level = levelOf(id, times)
          return (
            <li key={id} className={level ? 'won' : ''}>
              <span className="medal" aria-label={t.logros.level(level)} role="img">{level ? 'I'.repeat(level) : <Icon name="estrella" />}</span>
              <span><strong>{t.logros.feats[id].name}</strong><span>{t.logros.feats[id].how}</span><small>{level < levels.length ? t.logros.toNext(times, levels[level], level + 1) : t.logros.top(times)}</small></span>
            </li>
          )
        })}</ul>
      </section>
      <section>
        <h2>{t.logros.neighbours}</h2>
        {GROUPS.map(({ family, members }) => <div key={family} className="family"><h3>{t.families[family]}</h3>{members.map((who) => <File key={who.id} who={who} />)}</div>)}
      </section>
      <Prizes />
    </Page>
  )
}

/** Ficha de un personaje: se abre para ver lo que sabes y cómo averiguar el resto. */
function File({ who }: { who: CharacterSpec }) {
  const { t } = useI18n()
  const [dossier] = useStored('dossier')
  const [{ rating, best }] = useStored('ranking')
  if (!isUnlocked(who.id, tierOf({ rating, tier: best }).league)) {
    return <div className="file locked"><Retrato who={who} label="" /><span><strong>{who.name}</strong><small>{t.logros.locked(t.leagues[JOINS[who.id]].name)}</small></span></div>
  }
  const known = factsOf(dossier, who.id), { games, won, tells, said } = dossierOf(dossier, who.id), { tell, shows } = styleOf(who)
  const text: Record<Fact, string> = { estilo: t.styles[who.id], gesto: `${t.tells[tell]}.`, frase: sayingOf(t, who.id), significado: `${t.logros.means[shows]}.`, victoria: `${t.logros.record(won, games)}.` }
  const how = (fact: Fact) => (fact === 'significado' ? t.logros.seeAgain(TELLS_TO_READ - tells - said) : t.logros.howTo[fact])
  return (
    <details className="file">
      <summary><Retrato who={who} label="" /><span><strong>{who.name}</strong><small>{games ? t.logros.record(won, games) : t.logros.notMet}</small></span><Pips n={known.length} of={FACTS.length} /><Icon name="adelante" /></summary>
      <dl>{FACTS.map((fact) => <div key={fact} className={known.includes(fact) ? 'known' : ''}><dt>{t.logros.facts[fact]}</dt><dd>{known.includes(fact) ? text[fact] : `${how(fact)}.`}</dd></div>)}</dl>
    </details>
  )
}
