import { canUse, EXPRESSION_GOALS } from '../content/expressions'
import { useI18n } from '../i18n/useI18n'
import { useUnlocked } from '../storage/useUnlocked'
import { EXPRESSION_IDS, EXPRESSIONS, isTreat, type ExpressionId } from '../table'
import { Icon } from '../ui/bits'
import { TreatArt } from '../ui/TreatArt'
import { goalText } from './Prizes'

const ICONS = { frase: 'voz', gesto: 'mano', convite: 'alacena' } as const
const Sample = ({ id }: { id: ExpressionId }) => isTreat(id) ? <TreatArt item={id} /> : <Icon name={ICONS[EXPRESSIONS[id].kind]} />

/** Lo que se puede decir, hacer y convidar en la mesa. No se lleva puesto: todo lo ganado está a mano al jugar. */
export function Expressions() {
  const { t } = useI18n()
  const progress = useUnlocked()
  return (
    <section>
      <h2>{t.expressions.title}</h2>
      <p>{t.expressions.hint}</p>
      <ul className="prizes">{EXPRESSION_IDS.map((id) => { const won = canUse(id, progress); return <li key={id}><div className={won ? 'won' : ''}><Sample id={id} /><span><strong>{t.expressions.names[id]}</strong><small>{won ? t.expressions.ready : goalText(t, EXPRESSION_GOALS[id]!)}</small></span>{won && <Icon name="hecho" />}</div></li> })}</ul>
    </section>
  )
}

/** Aviso de las ganadas al acabar. */
export function NewExpressions({ ids }: { ids: readonly ExpressionId[] }) {
  const { t } = useI18n()
  return <>{ids.map((id) => <p key={id} className="moment"><strong>{t.expressions.earned(t.expressions.names[id])}</strong></p>)}</>
}
