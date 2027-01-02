import { href } from '../app/router'
import { CLANS } from '../clans/clans'
import { BOASTS } from '../content/sayings'
import { canTakeOff, earned, isMet, prizeOf, shown, SLOTS, worn, type Back, type Chinos, type Felt, type Goal, type PrizeIds, type Slot, type Won } from '../content/prizes'
import { GARMENTS, putOn } from '../content/wardrobe'
import type { Messages } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { findGood } from '../content/market'
import { useStored } from '../storage/useStored'
import { useUnlocked } from '../storage/useUnlocked'
import { Chino } from '../ui/Coins'
import { CardBack, PlayingCard } from '../ui/PlayingCard'
import { tapeteUrl } from '../ui/labrado/tapetes'
import { Icon } from '../ui/bits'
import { EmblemArt } from '../ui/Emblem'
import { FramedMe } from '../ui/Framed'
import { GarmentSample } from '../ui/GarmentSample'
import { Later } from '../ui/Later'
import { OutfitSample } from '../ui/OutfitSample'
import { Expressions } from './Expressions'
import { boastOf } from './table/voice'

export const nameOf = (t: Messages, slot: Slot, id: PrizeIds[Slot]) => (slot === 'phrase' ? `«${boastOf(t, id as PrizeIds['phrase'])}»` : (t.prizes.names[slot] as Record<string, string>)[id])
export function goalText(t: Messages, goal: Goal): string {
  switch (goal.kind) {
    case 'feat': return t.prizes.goals.feat(t.logros.feats[goal.feat].name, goal.level)
    case 'milestone': return t.prizes.goals.milestone(t.logros.milestones[goal.id].name)
    case 'gift': return t.prizes.goals.gift(t.clans.names[CLANS.find((c) => c.gifts.some((g) => g.id === goal.id))!.id].name)
    case 'village': return t.prizes.goals.village(t.clans.names[goal.id].place)
    case 'cards': return t.prizes.goals.cards
    case 'sale': return t.prizes.goals.sale(findGood(goal.id)!.good.price)
    case 'outfit': return t.prizes.goals.outfit(t.prizes.names.outfit[goal.id])
    default: return t.prizes.goals[goal.kind](goal.need)
  }
}

/** Los que se miran de cerca: la muestra va arriba y en grande. */
const BIG: readonly Slot[] = ['outfit', ...GARMENTS, 'felt', 'deck', 'back', 'frame']
/** Cómo se ve cada premio. Uno de otro sitio pide aquí su muestra. */
export const SAMPLE: { [S in Slot]: (id: PrizeIds[S]) => React.ReactNode } = {
  outfit: (id) => <OutfitSample id={id} />,
  hat: (id) => <GarmentSample slot="hat" id={id} />,
  shirt: (id) => <GarmentSample slot="shirt" id={id} />,
  jacket: (id) => <GarmentSample slot="jacket" id={id} />,
  trousers: (id) => <GarmentSample slot="trousers" id={id} />,
  accessory: (id) => <GarmentSample slot="accessory" id={id} />,
  jewel: (id) => <GarmentSample slot="jewel" id={id} />,
  felt: (id) => <Later name={`felt/${id}`} size={[104, 173]}>{() => <img className="felt-sample" src={tapeteUrl(prizeOf('felt', id) as Felt, 240, 400)} width="120" height="200" alt="" />}</Later>,
  deck: (id) => <div aria-hidden="true"><PlayingCard card="10-oros" serie={id} /></div>,
  back: (id) => <Later name={`back/${id}`} size={[104, 160]}>{() => <CardBack back={prizeOf('back', id) as Back} />}</Later>,
  chinos: (id) => <svg viewBox="-12 -12 24 24" aria-hidden="true"><Chino look={prizeOf('chinos', id) as Chinos} /></svg>,
  celebration: () => <Icon name="racha" />,
  phrase: () => <Icon name="voz" />,
  title: () => <Icon name="estrella" />,
  emblem: (id) => <Later name={`emblem/${id}`} size={[46, 46]}>{() => <EmblemArt id={id} />}</Later>,
  frame: (id) => <Later name={`frame/${id}`} size={[112, 119]}>{() => <FramedMe frame={id} width={12} />}</Later>,
}

/** Todos los premios: los ganados se ponen con un toque y los demás dicen cómo se consiguen. */
export function Prizes() {
  return <>{SLOTS.map((slot) => <Shelf key={slot} slot={slot} />)}<Expressions /></>
}

function Shelf({ slot }: { slot: Slot }) {
  const { t } = useI18n(), progress = useUnlocked()
  const hint = (t.prizes.hints as Partial<Record<Slot, string>>)[slot]
  return (
    <section>
      <h2>{t.prizes.slots[slot]}</h2>
      {hint && <p>{hint}</p>}
      {slot === 'title' && <p>{t.prizes.titleHint(earned(slot, progress).length)}</p>}
      <Choices slot={slot} />
    </section>
  )
}

/** Los premios de un sitio, para ponerse uno. */
export function Choices<S extends Slot>({ slot }: { slot: S }) {
  const { t } = useI18n()
  const [settings, set] = useStored('settings')
  const progress = useUnlocked(), on = worn(slot, settings[slot], progress)
  return (
    <ul className={`prizes ${BIG.includes(slot) ? 'big' : ''}`}>{shown(slot, progress).map((id) => {
      const { goal } = prizeOf(slot, id), won = isMet(goal, progress), name = nameOf(t, slot, id), foreign = slot === 'phrase' && Object.hasOwn(BOASTS, id), motif = (t.prizes.motifs as Partial<Record<Slot, Record<string, string>>>)[slot]?.[id]
      const inside = <>{SAMPLE[slot](id)}<span><strong>{name}</strong>{motif && <small>{motif}</small>}{foreign && <small>{(t.prizes.names.phrase as Record<string, string>)[id]}</small>}<small>{id === on ? t.prizes.wearing : won ? t.prizes.wear : goalText(t, goal!)}</small></span>{id === on && <Icon name="hecho" />}</>
      return <li key={id}>{won ? <button aria-pressed={id === on} onClick={() => set(putOn(settings, slot, id === on && canTakeOff(slot) ? null : id))}>{inside}</button> : goal!.kind === 'sale' ? <a href={href('mercado', findGood(goal!.id)!.stall, goal!.id.replace('/', '-'))}>{inside}</a> : <div>{inside}</div>}</li>
    })}</ul>
  )
}

/** Aviso de lo ganado al acabar. */
export function NewPrizes({ prizes }: { prizes: readonly Won[] }) {
  const { t } = useI18n()
  return <>{prizes.map(({ slot, id }) => <p key={slot + id} className="moment"><strong>{t.prizes.earned[slot](nameOf(t, slot, id))}</strong></p>)}</>
}
