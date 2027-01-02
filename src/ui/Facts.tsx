import { dossierOf, FACTS, factsOf, isComplete, TELLS_TO_READ, type Fact } from '../achievements/dossier'
import { href } from '../app/router'
import type { CharacterSpec } from '../content/characters'
import { styleOf } from '../content/styles'
import { useI18n } from '../i18n/useI18n'
import { sayingOf } from '../screens/table/voice'
import { useUnlocked } from '../storage/useUnlocked'
import { Eye } from './Eye'

/** Lo que has averiguado de un personaje y cómo averiguar el resto. */
export function Facts({ who }: { who: CharacterSpec }) {
  const { t } = useI18n()
  const { dossier } = useUnlocked()
  const known = factsOf(dossier, who.id), { games, won, tells, said } = dossierOf(dossier, who.id), { tell, shows } = styleOf(who)
  const text: Record<Fact, string> = { estilo: t.styles[who.id], gesto: `${t.tells[tell]}.`, frase: sayingOf(t, who.id), significado: `${t.logros.means[shows]}.`, victoria: `${t.logros.record(won, games)}.`, solo: t.logros.got }
  const how = (fact: Fact) => (fact === 'significado' ? t.logros.seeAgain(TELLS_TO_READ - tells - said) : t.logros.howTo[fact])
  return (
    <div className="facts">
      <dl>{FACTS.map((fact) => <div key={fact} className={known.includes(fact) ? 'known' : ''}><dt>{t.logros.facts[fact]}</dt><dd>{known.includes(fact) ? text[fact] : `${how(fact)}.`}</dd></div>)}</dl>
      {known.length > 0 && <p className="sight"><Eye who={who.id} /></p>}
      {isComplete(dossier, who.id) && <p className="mate"><a href={href()}>{t.logros.canPartner}</a></p>}
    </div>
  )
}
