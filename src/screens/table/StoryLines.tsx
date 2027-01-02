import type { Fact } from '../../achievements/dossier'
import { characterOf, type CharacterId, type CharacterSpec } from '../../content/characters'
import { styleOf } from '../../content/styles'
import { cardWithArticle, type Messages } from '../../i18n'
import { useI18n } from '../../i18n/useI18n'
import type { Callout } from '../../history/callouts'
import type { Moment } from '../../history/moment'
import { Icon } from '../../ui/bits'
import type { Story } from './useStory'

function tell(t: Messages, m: Moment, cast: readonly CharacterSpec[]): string {
  const name = (seat: number) => cast[seat - 1].name
  switch (m.kind) {
    case 'fallo': {
      const { best } = m.verdict
      if (best.type === 'play') return t.moment.betterCard(cardWithArticle(t, best.card))
      if (best.type === 'answer') return best.answer === 'no-quiero' ? t.moment.shouldFold : t.moment.shouldAccept
      return best.type === 'al-ver' && best.play ? t.moment.shouldPlay : t.moment.shouldFold
    }
    case 'farol': return (m.paid ? t.moment.bluffPaid : t.moment.bluffCalled)(name(m.seat))
    case 'farol-tuyo': return t.moment.yourBluff
    case 'buena-retirada': return t.moment.goodFold(m.saved)
    case 'retirada-cara': return t.moment.badFold
    case 'sena-perdida': return t.moment.missedSena(name(m.seat), t.senas[m.sena])
    case 'sena-cazada': return t.moment.caughtSena(name(m.by))
    case 'carta': return t.moment.yourCard(cardWithArticle(t, m.card))
  }
}

/** En qué quedó la seña que contó tu compañero. */
function verdictOf(t: Messages, { about, verdict }: Callout, cast: readonly CharacterSpec[]): string {
  const say = about.sure !== 'quiza' ? t.mates.verdict[verdict] : verdict === 'acierto' ? t.mates.doubt.wrong : t.mates.doubt.right
  return say(cast[1].name, cast[about.from - 1].name)
}

/** El momento clave de la mano, lo que explica tu compañero y quién vio tu seña. */
export function StoryLines({ story, cast, news }: { story: Story | null; cast: readonly CharacterSpec[]; news: readonly { id: CharacterId; facts: Fact[] }[] }) {
  const { t, list } = useI18n()
  const learnt = news.length > 0 && <p className="learnt"><Icon name="libro" />{t.logros.learned(list(news.map((n) => `${characterOf(n.id).name} (${n.facts.map((f) => t.logros.facts[f].toLowerCase()).join(', ')})`)))}</p>
  if (!story) return learnt ? <div className="story">{learnt}</div> : null
  const { moment, partner, saw, callout } = story
  const bluffer = moment?.kind === 'farol' && styleOf(cast[moment.seat - 1]).shows === 'farol' ? cast[moment.seat - 1] : null
  const others = saw?.filter((s) => s > 0).map((s) => cast[s - 1].name)
  return (
    <div className="story">
      {moment && <p className="moment"><strong>{tell(t, moment, cast)}</strong>{bluffer && ` ${t.tells[styleOf(bluffer).tell]}…`}</p>}
      {partner && <p>{t.moment.partner(cast[1].name, t.moment.reasons[partner.reason](cardWithArticle(t, partner.card)))}</p>}
      {callout && <p>{verdictOf(t, callout, cast)}</p>}
      {others && moment?.kind !== 'sena-cazada' && <p>{t.table.senaSeenBy(others)}</p>}
      {learnt}
    </div>
  )
}
