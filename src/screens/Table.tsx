import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { go, href } from '../app/router'
import { FEATS, levelUps, placeFeats, recordFeats, type FeatId } from '../achievements/feats'
import { progressFrom } from '../achievements/progress'
import { stampsOf } from '../content/villages'
import { isVariety, learnWord, missing, WORDS, type WordId } from '../content/words'
import { isLegend } from '../content/notebook'
import { recordMate } from '../achievements/mates'
import { recordMarks } from '../achievements/records'
import { isComplete, knows, recordGame } from '../achievements/dossier'
import { CLANS, clanNews, clanOf, relatives, type ClanId, type GiftId } from '../clans/clans'
import { castOf, characterOf, type CharacterId } from '../content/characters'
import { isUnlocked, newcomers } from '../content/neighbours'
import { isTesting } from '../app/testing'
import { openVariants, resolvePlace, type PlaceWins, type Variant } from '../content/places'
import { newExpressions } from '../content/expressions'
import { newPrizes, type Won } from '../content/prizes'
import { teamOf } from '../engine'
import { archiveGame, gameId } from '../history/archive'
import { tierName } from '../i18n'
import { sayingFrom } from '../content/expressions'
import { recordTour, type TourTable } from '../tour/tour'
import { useI18n } from '../i18n/useI18n'
import { compareTiers, tierOf, type LeagueId, type Tier } from '../ranking/leagues'
import { matchWeight, recordMatch } from '../ranking/ranking'
import { storage, type Schema } from '../storage/storage'
import { useStored } from '../storage/useStored'
import { LocalTable, type ExpressionId } from '../table'
import { Icon } from '../ui/bits'
import { LeagueBadge } from '../ui/LeagueBadge'
import { NewExpressions } from './Expressions'
import { NewPrizes } from './Prizes'
import { TourNews } from './Tour'
import { stylesOf, TableView, type HandEndInfo } from './table/TableView'

export function Table() {
  const [saved] = useState(() => storage.get('game'))
  useEffect(() => { if (!saved) go() }, [saved])
  return saved ? <Game saved={saved} /> : null
}

type SavedGame = NonNullable<Schema['game']>
/** Lo que cambia en el ranking al acabar. `move`: sube (> 0), baja (< 0) o sigue en su liga. */
type Outcome = { delta: number; tier: Tier; move: number; streak: number; lostStreak: number; joined: CharacterId[]; page: LeagueId | null; feats: { id: FeatId; level: number }[]; prizes: Won[]; expressions: readonly ExpressionId[]; souvenirs: CharacterId[]; partners: CharacterId[]; opened: Variant[]; met: CharacterId[]; gifts: GiftId[]; stamps: ClanId[]; word: WordId | null }

/** Una partida contra bots: se guarda tras cada jugada y al acabar cuenta en el ranking. */
function Game({ saved }: { saved: SavedGame }) {
  const [settings] = useStored('settings')
  const { t, list } = useI18n()
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [reviewId, setReviewId] = useState<string | null>(null)
  const cast = useMemo(() => castOf(saved), [saved])
  const [table] = useState(() => new LocalTable({ skills: saved.skills, styles: stylesOf(cast), seed: saved.seed, pace: settings.pace, resume: saved.state, log: saved.log, ...(saved.tour && { greeting: { seat: 1, id: sayingFrom(saved.tour.village) } }) }))
  const { view } = useSyncExternalStore(table.subscribe, table.getSnapshot)
  // Se fija al sentarse: subir de liga al ganar no cambia de sitio en mitad de la mesa.
  const [place] = useState(() => resolvePlace(saved.place, tierOf(storage.get('ranking')).league))

  // Guarda tras cada jugada y anota el resultado una sola vez.
  const recorded = useRef(false)
  const helped = useRef(!!saved.helped)
  const [known] = useState(() => storage.get('dossier'))
  const progress = `${view.handNumber}|${view.phase}|${view.turn}|${view.bet}|${view.cardCounts.join()}`
  useEffect(() => {
    if (recorded.current) return
    if (view.phase !== 'fin-partida') { storage.set('game', { ...saved, state: table.save(), log: table.log(), ...(helped.current && { helped: true }) }); return }
    recorded.current = true
    const before = storage.get('ranking')
    const result = { at: new Date().toISOString(), skills: saved.skills, won: view.chicas[0] > view.chicas[1], chicas: view.chicas }
    const next = recordMatch(before, { ...result, weight: matchWeight(view.rules) })
    storage.set('games', archiveGame(storage.get('games'), { ...result, seed: saved.seed, cast: saved.cast, rules: view.rules, scores: view.scores, hands: table.log() }))
    if (table.log().length) setReviewId(gameId(result))
    storage.set('ranking', next)
    const league = ({ rating, best }: typeof next) => tierOf({ rating, tier: best }).league
    storage.set('dossier', recordGame(storage.get('dossier'), [cast[0].id, cast[2].id].filter((id) => saved.tour || isUnlocked(id, league(before), storage.get('dossier'))), result.won, helped.current))
    storage.set('mates', recordMate(storage.get('mates'), cast[1].id, table.log(), result.won))
    const progress = { ...progressFrom((key) => storage.get(key)), dossier: known }, { feats } = progress
    // Una partida reanudada con un registro incompleto no da logros, pero acaba bien.
    try {
      storage.set('feats', recordFeats(feats, view.rules, table.log(), 0, result.won))
      storage.set('records', recordMarks(storage.get('records'), view.rules, table.log(), 0))
    } catch { /* registro ilegible */ }
    const wonBefore = storage.get('places')
    const choices = (r: typeof next, wins: PlaceWins) => openVariants({ best: league(r), wins, testing: isTesting(storage.get('settings')) }), had = choices(before, wonBefore)
    if (saved.tour) storage.set('tour', recordTour(storage.get('tour'), saved.tour, result.won))
    // La gira pasa por sitios a los que aún no se ha llegado: ganar allí no los abre antes de tiempo.
    if (result.won && (!saved.tour || had.includes(place))) {
      const wins = { ...wonBefore, [place]: (wonBefore[place] ?? 0) + 1 }
      storage.set('places', wins)
      storage.set('feats', placeFeats(storage.get('feats'), wins))
    }
    // Jugar con la app en A Fala apunta una palabra por partida.
    const word = isVariety(settings.language) ? missing(storage.get('words'))[0] ?? null : null
    if (word) storage.set('words', learnWord(storage.get('words'), word))
    storage.set('game', null)
    const stamps = stampsOf(known)
    const tier = tierOf(next)
    setOutcome({ opened: choices(next, storage.get('places')).filter((v) => !had.includes(v)), delta: next.matches[0].delta, tier, move: compareTiers(tier, tierOf(before)), streak: next.streak, lostStreak: next.streak ? 0 : before.streak, joined: newcomers(league(before), league(next)), page: league(next) === league(before) ? null : league(next), feats: levelUps(feats, storage.get('feats')), prizes: newPrizes(progress, progressFrom((key) => storage.get(key))), expressions: newExpressions(progress, progressFrom((key) => storage.get(key))), word, stamps: stampsOf(storage.get('dossier')).filter((id) => !stamps.includes(id)), souvenirs: [cast[0].id, cast[2].id].filter((id) => knows(storage.get('dossier'), id, 'victoria') && !knows(known, id, 'victoria')), partners: [cast[0].id, cast[2].id].filter((id) => isComplete(storage.get('dossier'), id) && !isComplete(known, id)), ...clanNews(known, storage.get('dossier')) })
  }, [progress, saved, cast, known, place, table, settings.language, view.phase, view.chicas, view.scores, view.rules])

  const { handLimit } = view.rules
  // Se cuenta al sentarse; con la primera carta en la mesa deja de ocupar sitio.
  const kin = view.handNumber === 1 && !view.rounds.some((r) => r.plays.length) ? relatives(cast.map((c) => c.id)) : null
  return (
    <TableView
      table={table} skills={saved.skills} cast={cast} place={place}
      note={handLimit === null ? null : (view.handNumber > handLimit ? t.table.tieBreak : t.table.dealOf(view.handNumber, handLimit))}
      anyone={!!saved.tour}
      brief={saved.tour ? view.handNumber === 1 && t.tour.brief(t.clans.names[saved.tour.village].place, t.tour.tables[saved.tour.table]) || null : kin && t.clans.together(list(kin.ids.map((id) => characterOf(id).name)), t.clans.names[kin.clan].name)}
      onAdvice={() => { helped.current = true }}
      end={(info) => <HandEnd info={info} outcome={outcome} tour={saved.tour} reviewId={reviewId} onNext={() => table.send({ type: 'deal' })} />}
    />
  )
}

function HandEnd({ info: { snap, lines, retry }, outcome, tour, reviewId, onNext }: { info: HandEndInfo; outcome: Outcome | null; tour?: TourTable; reviewId: string | null; onNext: () => void }) {
  const { t, list } = useI18n()
  const [settings] = useStored('settings')
  const { view } = snap
  const { winner, points, reason } = view.result!
  const us = winner === teamOf(view.seat)
  const reasonText = { rondas: t.table.byCards, 'no-quiero': us ? t.table.theyDeclined : t.table.weDeclined, 'a-casa': us ? t.table.theyFolded : t.table.weFolded, empate: t.table.threeTies }[reason]
  if (view.phase === 'fin-partida') {
    // En la rápida, la última mano puede ganarla quien pierde la partida.
    const won = view.chicas[teamOf(view.seat)] > view.chicas[1 - teamOf(view.seat)]
    return (
      <div className={`hand-end ${won ? 'us' : 'them'}`} role="status">
        <h2>{won ? t.table.matchWon : t.table.matchLost}</h2>
        <p>{view.rules.handLimit && `${view.scores[0]}–${view.scores[1]}. `}{outcome && t.table.delta(`${outcome.delta > 0 ? '+' : ''}${outcome.delta}`)}</p>
        {lines}
        {outcome && <p className={`league-move ${outcome.move > 0 ? 'rise' : ''}`}><LeagueBadge tier={outcome.tier} /><strong>{(outcome.move > 0 ? t.table.leagueUp : outcome.move < 0 ? t.table.leagueDown : t.table.leagueSame)(tierName(t, outcome.tier))}</strong></p>}
        {outcome && <div className="news">
          {tour && <TourNews at={tour} won={won} />}
          {!!outcome.joined.length && <p className="moment"><strong>{t.logros.joined(list(outcome.joined.map((id) => characterOf(id).name)))}</strong></p>}
          {outcome.page && <p className="moment"><strong><a href={href('cuaderno')}>{t.notebook.opened(t.notebook.pages[outcome.page].title)}</a></strong></p>}
          {outcome.page && isLegend(outcome.page) && <p className="moment"><strong><a href={href('cuaderno', 'leyendas')}>{t.notebook.newLegend(t.notebook.legends[outcome.page].title)}</a></strong></p>}
          {outcome.stamps.map((id) => <p key={id} className="moment"><strong><a href={href('cuaderno', 'pueblos')}>{t.notebook.newStamp(t.clans.names[id].place)}</a></strong></p>)}
          {outcome.word && isVariety(settings.language) && <p className="moment"><a href={href('cuaderno', 'palabras')}>{t.notebook.newWord(WORDS[outcome.word][settings.language], t.notebook.words.means[outcome.word])}</a></p>}
          {outcome.feats.map(({ id, level }) => <p key={id} className="moment"><strong>{t.logros.levelUp(t.logros.feats[id].name, FEATS[id].levels.length > 1 ? level : 0)}</strong></p>)}
          <NewPrizes prizes={outcome.prizes} />
          <NewExpressions ids={outcome.expressions} />
          {outcome.souvenirs.map((id) => <p key={id} className="moment"><a href={href('alacena')}>{t.souvenirs.given(characterOf(id).name, t.souvenirs.items[id].name)}</a></p>)}
          {outcome.partners.map((id) => <p key={id} className="moment"><strong><a href={href()}>{t.logros.newPartner(characterOf(id).name)}</a></strong></p>)}
          {!!outcome.opened.length && settings.table3d && <p className="moment"><strong><a href={href()}>{t.home.whereNew(list(outcome.opened.map((v) => t.places[v])))}</a></strong></p>}
          {outcome.met.map((id) => <p key={id} className="moment"><a href={href('familias', clanOf(id)!.id, id)}>{t.clans.told(characterOf(id).name, t.clans.names[clanOf(id)!.id].name)}</a></p>)}
          {outcome.gifts.map((id) => <p key={id} className="moment"><strong><a href={href('familias', CLANS.find((c) => c.gifts.some((g) => g.id === id))!.id)}>{t.clans.gift(t.clans.giftNames[id].name)}</a></strong></p>)}
        </div>}
        {outcome && (outcome.streak > 1 || outcome.lostStreak > 1) && <p className={`streak-line ${outcome.streak ? 'on' : ''}`}><Icon name="racha" />{outcome.streak ? t.home.streak(outcome.streak) : t.table.streakLost(outcome.lostStreak)}</p>}
        <div className="controls"><a className="act gold" href={tour ? href('gira') : href()}>{tour ? t.tour.onward : t.table.home}</a>{reviewId && <a className="act" href={href('repaso', reviewId)}>{t.review.open}</a>}<a className="act" href={href('ranking')}>{t.table.seeRanking}</a></div>
      </div>
    )
  }
  return (
    <div className={`hand-end ${us ? 'us' : 'them'}`} role="status">
      <h2>{winner === null ? t.table.noHand : view.phase === 'fin-chica' ? (us ? t.table.chicaUs : t.table.chicaThem) : us ? t.table.pointsUs(points) : t.table.pointsThem(points)}</h2>
      <p>{reasonText}</p>
      {lines}
      <div className="controls"><button className="act gold" onClick={onNext} autoFocus>{t.table.deal}</button>{retry && <button className="act" onClick={retry}><Icon name="deshacer" />{t.moment.retry}</button>}</div>
    </div>
  )
}
