import { useState } from 'react'
import { sameSkill, SKILL_ORDER, topRival, type SkillId, type TableSkills } from '../ai'
import { isComplete } from '../achievements/dossier'
import { go, href } from '../app/router'
import { isTesting } from '../app/testing'
import { hasMet } from '../clans/clans'
import { castOf, CHARACTERS } from '../content/characters'
import { isUnlocked, seatCast } from '../content/neighbours'
import { placeFor, type Variant } from '../content/places'
import { createGame, createRandom, FORMATS, randomSeed, type FormatId } from '../engine'
import { isGuideDone } from '../guide/hands'
import { archiveGame } from '../history/archive'
import { tierName } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { skillsFor, tierOf } from '../ranking/leagues'
import { matchWeight, playedIn, recordMatch } from '../ranking/ranking'
import { nextStop } from '../tour/tour'
import { useAvatar } from '../storage/useAvatar'
import { useStored } from '../storage/useStored'
import { useOpenLeague, useUnlocked } from '../storage/useUnlocked'
import { Icon, Segmented, Sheet } from '../ui/bits'
import { LeagueBadge } from '../ui/LeagueBadge'
import { PlayingCard } from '../ui/PlayingCard'
import { MyPortrait } from '../ui/MyPortrait'
import { Retrato } from '../ui/Retrato'
import { findGood } from '../content/market'
import { balance, owns, withTrial } from '../market/purse'
import { isPursued, pinnedLine } from './pinned'
import { wishHref } from './market/shop'
import { nameOf } from './Prizes'
import { DailyCard } from './DailyStreak'
import { GuideInvite } from './Guide'
import { MatePicker } from './MatePicker'
import { PlacePicker } from './PlacePicker'

const SEATS = [[1, 'partner'], [0, 'right'], [2, 'left']] as const

/** `invited`: a quién se invita a la partida desde el árbol de su familia. */
export function Home({ invited }: { invited?: string }) {
  const { t } = useI18n()
  const [game, setGame] = useStored('game')
  const [games, setGames] = useStored('games')
  const [ranking, setRanking] = useStored('ranking')
  const [settings, setSettings] = useStored('settings')
  const [lessons] = useStored('lessons')
  const [feats] = useStored('feats')
  const [tour] = useStored('tour'), stop = nextStop(tour)
  const pinned = isPursued(settings.pinned, feats) ? settings.pinned : null
  const [chosen, setChosen] = useState<TableSkills | null>(null)
  const [dossier] = useStored('dossier'), open = useUnlocked(), openLeague = useOpenLeague()
  const [wins] = useStored('places')
  const tier = tierOf(ranking), best = tierOf({ rating: ranking.rating, tier: ranking.best }).league
  const guest = CHARACTERS.find((c) => c.id === invited && isUnlocked(c.id, openLeague, open.dossier))
  const mates = CHARACTERS.filter((c) => isComplete(open.dossier, c.id) && isUnlocked(c.id, openLeague, open.dossier) && c.id !== guest?.id)
  const me = useAvatar()
  const partner = mates.find((c) => c.id === settings.partner)
  /** Sin elegir nada, la mesa la pone la liga. */
  const skills = chosen ?? skillsFor(tier)
  const [format, setFormat] = useState<FormatId>('chica')
  const [place, setPlace] = useState<Variant | null>(null)
  const [guide] = useStored('guide')
  const [leaving, setLeaving] = useState(false)

  const start = () => {
    const seed = randomSeed()
    const rules = { ...FORMATS[format], alVerStake: settings.alVerStake, allTied: settings.allTied }
    // Con el nivel elegido a mano, los rivales salen de todos los que ya se han desbloqueado.
    const cast = seatCast(chosen ? null : tier.league, openLeague, createRandom(seed), { guest: guest?.id, partner: partner?.id, dossier: open.dossier, isNew: (id) => !hasMet(dossier, id) })
    setGame({ skills, seed, cast, state: createGame({ seed, rules }), ...(format === 'rapida' && place ? { place } : {}) })
    go('mesa')
  }
  const leave = () => {
    if (game) {
      const { rules, scores, chicas } = game.state
      const result = { at: new Date().toISOString(), skills: game.skills, won: false, chicas }
      setRanking(recordMatch(ranking, { ...result, abandoned: true, weight: matchWeight(rules) }))
      setGames(archiveGame(games, { ...result, abandoned: true, seed: game.seed, cast: game.cast, rules, scores, hands: game.log ?? [] }))
    }
    setGame(null)
    setLeaving(false)
  }

  return (
    <div className="home">
      <header className="hero">
        <a className="icon-btn me" href={href('perfil')} aria-label={t.profile.title}>{me ? <MyPortrait who={me} /> : <Icon name="perfil" />}</a>
        <a className="icon-btn settings" href={href('ajustes')} aria-label={t.settings.title}><Icon name="ajustes" /></a>
        <div className="hero-cards" aria-hidden="true"><PlayingCard card="1-espadas" /><PlayingCard card="7-oros" /><PlayingCard card="7-copas" /><PlayingCard card="4-bastos" /></div>
        <h1>{t.home.game}</h1>
        <p>{t.home.tagline}</p>
      </header>
      <div className="page">
        <DailyCard />
        {!game && !playedIn(ranking.totals) && !isGuideDone(guide) && <GuideInvite />}
        {game ? (
          <section className="panel resume">
            <div className="cast">{castOf(game).map((c) => <Retrato key={c.id} who={c} />)}</div>
            <h2>{t.home.waiting}</h2>
            <p>{t.home.standing(game.state.scores[0], game.state.scores[1], t.skills[topRival(game.skills)].name)}</p>
            <a className="btn primary" href={href('mesa')}>{t.home.resume}</a>
            <button className="btn quiet" onClick={() => setLeaving(true)}>{t.home.leave}</button>
          </section>
        ) : (
          <section className="panel">
            <h2>{t.home.newGame}</h2>
            {guest && <p className="guest"><Retrato who={guest} label="" /><span>{t.clans.invited(guest.name)}</span><a className="icon-btn" href={href()} aria-label={t.clans.uninvite}><Icon name="cerrar" /></a></p>}
            {ranking.streak > 1 && <p className="streak-line on"><Icon name="racha" />{t.home.streak(ranking.streak)}</p>}
            <div className="skills" role="radiogroup" aria-label={t.home.difficulty}>
              <button className="by-league" role="radio" aria-checked={!chosen} onClick={() => setChosen(null)}><LeagueBadge tier={tier} /><span><strong>{t.home.byLeague}</strong><small>{t.home.byLeagueHint(tierName(t, tier))}</small></span></button>
              {SKILL_ORDER.map((id) => <button key={id} role="radio" aria-checked={!!chosen?.every((s) => s === id)} onClick={() => setChosen(sameSkill(id))}><strong>{t.skills[id].name}</strong><small>{t.skills[id].description}</small></button>)}
            </div>
            <details className="custom">
              <summary>{t.home.perSeat}</summary>
              {SEATS.map(([seat, label]) => (
                <label key={seat}>{t.home[label]}
                  <select value={skills[seat]} onChange={(e) => setChosen(skills.map((s, i) => (i === seat ? (e.target.value as SkillId) : s)) as unknown as TableSkills)}>
                    {SKILL_ORDER.map((id) => <option key={id} value={id}>{t.skills[id].name}</option>)}
                  </select>
                </label>
              ))}
            </details>
            <Segmented label={t.home.length} value={format} onChange={setFormat} options={[{ value: 'rapida', label: t.home.quick }, { value: 'chica', label: t.home.oneChica }, { value: 'dos', label: t.home.twoChicas }]} />
            <p className="hint" role="status">{t.home.formatHints[format]}</p>
            {format === 'rapida' && settings.table3d && <PlacePicker value={place} onChange={setPlace} byLeague={placeFor(tier.league)} access={{ best, wins, testing: isTesting(settings) }} />}
            <MatePicker mates={mates} value={partner} onChange={(id) => setSettings({ ...settings, partner: id })} />
            <button className="btn primary" onClick={start}>{t.home.sit}</button>
          </section>
        )}
        {lessons.length === 0 && <a className="invite" href={href('aprender')}><Icon name="libro" /><span><strong>{t.home.never}</strong><small>{t.home.neverHint}</small></span></a>}
        <a className="invite" href={href('gira')}><Icon name="mapa" /><span><strong>{t.tour.title}</strong><small>{stop ? t.tour.next(t.clans.names[stop].place) : t.tour.finished}</small></span></a>
        <MarketInvite />
        <a className="invite" href={href('logros')}><Icon name="estrella" /><span><strong>{t.logros.title}</strong><small>{pinned ? pinnedLine(t, pinned, feats[pinned]) : t.logros.hint}</small></span></a>
        {games.length > 0 && <a className="invite" href={href('historial')}><Icon name="historial" /><span><strong>{t.review.invite}</strong><small>{t.review.inviteHint}</small></span></a>}
        <a className="invite" href={href('anotador')}><Icon name="lapiz" /><span><strong>{t.home.realCards}</strong><small>{t.home.realCardsHint}</small></span></a>
      </div>
      {leaving && <Sheet title={t.home.leaveTitle} onClose={() => setLeaving(false)}><p>{t.home.leaveBody}{ranking.streak > 1 && ` ${t.home.leaveStreak(ranking.streak)}`}</p><div className="stack"><button className="btn danger" onClick={leave}>{t.home.leave}</button><button className="btn" onClick={() => setLeaving(false)}>{t.home.stay}</button></div></Sheet>}
    </div>
  )
}

/** El mercado: cuántas pirritas hay o cuánto falta para lo que se quiere comprar. */
function MarketInvite() {
  const { t } = useI18n(), [purse] = useStored('purse'), [settings] = useStored('settings'), testing = isTesting(settings), funds = balance(purse, testing)
  const wish = owns(testing ? withTrial(purse) : purse, settings.wish ?? '') ? undefined : findGood(settings.wish)?.good
  const line = wish ? t.market.toward(nameOf(t, wish.slot, wish.id as Parameters<typeof nameOf>[2]), Math.max(0, wish.price - funds)) : t.market.invite(funds)
  return <a className="invite" href={wish ? wishHref(settings.wish!) : href('mercado')}><Icon name="cesta" /><span><strong>{t.market.title}</strong><small>{line}</small></span></a>
}
