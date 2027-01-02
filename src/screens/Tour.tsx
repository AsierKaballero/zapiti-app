import { useState } from 'react'
import { go, href } from '../app/router'
import { isTesting } from '../app/testing'
import { CLANS, membersOf, type ClanId } from '../clans/clans'
import { characterOf } from '../content/characters'
import { sayingFrom } from '../content/expressions'
import { createGame, createRandom, FORMATS, randomSeed } from '../engine'
import { isComplete } from '../achievements/dossier'
import { storage } from '../storage/storage'
import { useI18n } from '../i18n/useI18n'
import { useStored } from '../storage/useStored'
import { useOpenLeague, useUnlocked } from '../storage/useUnlocked'
import { canPlay, doneStops, eldersOf, isDone, isWon, nextStop, pendingBefore, ROUTE, seatTour, stopOf, TABLE_FORMAT, TABLES, type TableId, type TourTable } from '../tour/tour'
import { Icon, Page } from '../ui/bits'
import { Retrato } from '../ui/Retrato'
import { VillageMap } from '../ui/VillageMap'
import { PlacePhoto } from './PlacePicker'
import { expressionMeaning, expressionName } from './table/voice'

/** La gira: diez pueblos, de Robledillo a Valverde. `village` es el que se mira; sin él, el que toca. */
export function Tour({ village }: { village: string }) {
  const { t } = useI18n()
  const [tour] = useStored('tour')
  const next = nextStop(tour), done = doneStops(tour), nameOf = (id: ClanId) => t.clans.names[id].place
  const shown = ROUTE.find((id) => id === village) ?? next ?? ROUTE[0]
  return (
    <Page title={t.tour.title} back={href()}>
      <div className="tally"><strong>{t.tour.progress(done.length, ROUTE.length)}</strong><progress value={done.length / ROUTE.length} aria-label={t.tour.title} /></div>
      <StopCard key={shown} id={shown} />
      <VillageMap won={done} nameOf={nameOf} label={t.tour.map} route={ROUTE} now={shown} />
      <section>
        <h2>{t.tour.route}</h2>
        <ol className="stops">{ROUTE.map((id, i) => {
          const before = pendingBefore(tour, id)
          return (
            <li key={id}>
              <a href={href('gira', id)} className={isDone(tour, id) ? 'won' : before ? 'far' : 'now'} aria-current={id === shown ? 'true' : undefined}>
                <b aria-hidden="true">{i + 1}</b>
                <span><strong>{nameOf(id)}</strong><small>{t.clans.names[id].name}</small></span>
                {isDone(tour, id) ? <Icon name="hecho" /> : before ? <Icon name="candado" /> : <Icon name="adelante" />}
              </a>
            </li>
          )
        })}</ol>
      </section>
      {!done.length && <p className="note">{t.tour.sameRules}</p>}
    </Page>
  )
}

/** Un pueblo: quién te recibe, sus dos mesas y lo que te llevas. */
function StopCard({ id }: { id: ClanId }) {
  const { t, list } = useI18n()
  const [tour] = useStored('tour'), [settings] = useStored('settings'), [game, setGame] = useStored('game')
  const open = useUnlocked(), league = useOpenLeague()
  const [dossier] = useStored('dossier')
  const [busy, setBusy] = useState(false)
  const testing = isTesting(settings), before = testing ? null : pendingBefore(tour, id)
  const { place, name } = t.clans.names[id], clan = CLANS.find((c) => c.id === id)!, elders = eldersOf(clan), host = characterOf(elders[0]), dicho = sayingFrom(id)

  const play = (table: TableId) => {
    if (game) { setBusy(true); return }
    const at: TourTable = { village: id, table }, { skills, places } = stopOf(id), seed = randomSeed()
    const rules = { ...FORMATS[TABLE_FORMAT[table]], alVerStake: settings.alVerStake, allTied: settings.allTied }
    const partner = settings.partner && isComplete(open.dossier, settings.partner) ? settings.partner : undefined
    const cast = seatTour(at, league, createRandom(seed), { partner, dossier })
    setGame({ skills, seed, cast, state: createGame({ seed, rules }), place: places[table], tour: at })
    go('mesa')
  }

  return (
    <section className="panel stop">
      <div className="stop-head"><PlacePhoto of={stopOf(id).places.familia} /><div><small>{t.tour.stop(ROUTE.indexOf(id) + 1, ROUTE.length)}</small><h2>{place}</h2></div></div>
      <div className="host"><Retrato who={host} label="" /><p><strong>{host.name}</strong>{t.tour.welcomes[id]}</p></div>
      {before ? <p className="shut"><Icon name="candado" />{t.tour.lockedStop(t.clans.names[before].place)}</p> : (
        <ol className="tables">{TABLES.map((table) => {
          const at: TourTable = { village: id, table }, won = isWon(tour, at), can = testing || canPlay(tour, at), format = TABLE_FORMAT[table] === 'rapida' ? t.home.quick : t.home.oneChica
          const faces = table === 'mayores' ? elders : membersOf(clan).filter((x) => !elders.includes(x))
          return (
            <li key={table} className={won ? 'won' : ''}>
              <span className="faces-row" aria-hidden="true">{faces.slice(0, 2).map((x) => <Retrato key={x} who={characterOf(x)} label="" />)}</span>
              <span><strong>{t.tour.tables[table]}</strong><small>{table === 'mayores' ? list(elders.map((x) => characterOf(x).name)) : t.tour.twoOf(name)}</small><small>{format}{won && `. ${t.tour.won}`}</small></span>
              {can ? <button className={`btn small ${won ? '' : 'primary'}`} aria-label={`${won ? t.tour.again : t.tour.play}: ${t.tour.tables[table]}`} onClick={() => play(table)}>{won ? t.tour.again : t.tour.play}</button> : <Icon name="candado" />}
            </li>
          )
        })}</ol>
      )}
      {busy && game && <div className="stack" role="status"><p>{t.tour.busy}</p><a className="btn" href={href('mesa')}>{t.home.resume}</a><a className="btn quiet" href={href()}>{t.tour.goHome}</a></div>}
      <p className="dicho"><Icon name={isDone(tour, id) ? 'hecho' : 'voz'} /><span><small>{isDone(tour, id) ? t.tour.learnt : t.tour.toLearn}</small><strong>«{expressionName(t, dicho)}»</strong>{expressionMeaning(t, dicho) && <small>{expressionMeaning(t, dicho)}</small>}</span></p>
    </section>
  )
}

/** Cómo queda la gira al acabar una partida de ella. */
export function TourNews({ at, won }: { at: TourTable; won: boolean }) {
  const { t } = useI18n()
  const [tour] = useState(() => storage.get('tour'))
  const { place } = t.clans.names[at.village], next = nextStop(tour)
  return <p className="moment"><strong>{!won ? t.tour.lost(place) : !isDone(tour, at.village) ? t.tour.half(place) : next ? t.tour.doneStop(place, t.clans.names[next].place) : t.tour.finished}</strong></p>
}
