import { useState } from 'react'
import { knows } from '../achievements/dossier'
import { featOf, levelOf } from '../achievements/feats'
import { achieved } from '../achievements/tally'
import { href } from '../app/router'
import { hasMet } from '../clans/clans'
import { CHARACTERS } from '../content/characters'
import { isUnlocked } from '../content/neighbours'
import { earned, shown, SLOTS, worn, type PrizeIds, type Slot } from '../content/prizes'
import { GARMENTS } from '../content/wardrobe'
import { useI18n } from '../i18n/useI18n'
import { frameable, framedIn, FRAMES, isFeat, putInFrame, type Avatar, type FrameId } from '../profile/profile'
import { playedIn, winRate } from '../ranking/ranking'
import { useAvatar, useOwn } from '../storage/useAvatar'
import { useProgress } from '../storage/useProgress'
import { useStored } from '../storage/useStored'
import { useOpenLeague, useUnlocked } from '../storage/useUnlocked'
import { Icon, Page, Sheet } from '../ui/bits'
import { MyEmblem } from '../ui/Emblem'
import { useMyFrame } from '../ui/Framed'
import { MyFigure, MyPortrait } from '../ui/MyPortrait'
import { Retrato } from '../ui/Retrato'
import { Marks } from './Achievements'
import { Look } from './Look'
import { nameOf, SAMPLE } from './Prizes'
import { Standing } from './Standing'

/** La ficha del jugador: quién es, cómo le va y lo que quiere enseñar. */
export function ProfileScreen() {
  const { t } = useI18n()
  return (
    <Page title={t.profile.title} back={href()}>
      <Me />
      <section><h2>{t.profile.score}</h2><Standing /></section>
      <Games />
      <Frames />
      <Wearing />
      <Collection />
      <Marks />
    </Page>
  )
}

function Me() {
  const { t } = useI18n()
  const [settings, set] = useStored('settings'), [profile, setProfile] = useStored('profile')
  const [editing, setEditing] = useState(false), [dressing, setDressing] = useState(false)
  const me = useAvatar(), own = useOwn(), league = useOpenLeague(), open = useUnlocked(), title = worn('title', settings.title, open), frame = useMyFrame()
  return (
    <section className="me-card">
      <button className="frame" style={frame} onClick={() => setEditing(true)} aria-label={t.profile.edit}>{me ? <MyPortrait who={me} /> : <Icon name="perfil" />}</button>
      <div>
        <h2>{settings.name || t.common.you} <MyEmblem /></h2>
        {title && <p>{t.prizes.names.title[title]}</p>}
        <div className="row"><button className="btn small" onClick={() => setEditing(true)}><Icon name="lapiz" />{me ? t.profile.editShort : t.profile.noCharacter}</button>{me && <button className="btn small" onClick={() => setDressing(true)}>{t.traits.title}</button>}</div>
      </div>
      {dressing && me && <Look me={me} onClose={() => setDressing(false)} />}
      {editing && (
        <Sheet title={t.profile.edit} onClose={() => setEditing(false)}>
          <div className="form"><label>{t.settings.name}<input value={settings.name} maxLength={16} placeholder={t.common.you} onChange={(e) => set({ ...settings, name: e.target.value })} onBlur={() => set({ ...settings, name: settings.name.trim() })} /></label></div>
          <h3 className="tight">{t.profile.character}</h3>
          <button className="btn own" aria-pressed={me?.id === 'propio'} onClick={() => { setProfile({ ...profile, avatar: 'propio' }); setEditing(false); setDressing(true) }}><span className="face"><MyOwnFace who={own} on={me?.id === 'propio'} /></span><span><strong>{profile.looks.propio ? t.traits.mine : t.traits.create}</strong><small>{t.traits.createHint}</small></span></button>
          <h3 className="tight">{t.traits.neighbours}</h3>
          <p className="note">{t.profile.characterHint}</p>
          <ul className="faces">{CHARACTERS.filter((c) => isUnlocked(c.id, league, open.dossier)).map((c) => (
            <li key={c.id}><button aria-pressed={c.id === me?.id} onClick={() => setProfile({ ...profile, avatar: c.id })}><Retrato who={c} label="" /><strong>{c.name}</strong></button></li>
          ))}</ul>
        </Sheet>
      )}
    </section>
  )
}

/** Solo se guarda la foto de quien te representa: si no es el tuyo, sale el de partida. */
const MyOwnFace = ({ who, on }: { who: Avatar; on: boolean }) => (on ? <MyPortrait who={who} /> : <Retrato who={who} label="" />)

const RESULTS = ['won', 'lost', 'abandoned'] as const

/** Ganadas frente a perdidas y abandonadas. */
function Games() {
  const { t, dates } = useI18n()
  const [{ totals }] = useStored('ranking')
  const rate = winRate(totals)
  return (
    <section>
      <h2>{t.profile.record}</h2>
      {rate === null ? <><p className="lead">{t.ranking.none}</p><a className="btn primary" href={href()}>{t.ranking.playFirst}</a></> : (
        <div className="results">
          <p><strong className="big">{rate.toLocaleString(dates, { style: 'percent', maximumFractionDigits: 0 })}</strong> {t.profile.winRate}<small>{t.ranking.record(totals.won, playedIn(totals))}</small></p>
          <div className="bar" aria-hidden="true">{RESULTS.filter((r) => totals[r]).map((r) => <i key={r} className={r} style={{ flexGrow: totals[r] }} />)}</div>
          <dl>{RESULTS.map((r) => <div key={r}><dt><i className={r} />{t.profile[r]}</dt><dd>{totals[r]}</dd></div>)}</dl>
          {totals.abandoned > 0 && <small>{t.profile.abandonedNote}</small>}
        </div>
      )}
    </section>
  )
}

function Frames() {
  const { t } = useI18n()
  const [profile, set] = useStored('profile')
  const [slot, setSlot] = useState<number | null>(null)
  const progress = useUnlocked()
  const framed = framedIn(profile, progress), choices = frameable(progress)
  const textOf = (id: FrameId) => (isFeat(id) ? t.logros.feats[id] : t.logros.milestones[id])
  const medal = (id: FrameId) => {
    const level = isFeat(id) && featOf(id).levels.length > 1 ? levelOf(id, progress.feats[id]) : 0
    return <span className="medal" role="img" aria-label={level ? t.logros.level(level) : t.logros.got}>{level ? 'I'.repeat(level) : <Icon name="hecho" />}</span>
  }
  const put = (id: FrameId | null) => { set({ ...profile, framed: putInFrame(framed, slot!, id) }); setSlot(null) }
  return (
    <section>
      <h2>{t.profile.framed}</h2>
      <ul className="wall">{Array.from({ length: FRAMES }, (_, i) => framed[i]).map((id, i) => (
        <li key={i} className={id ? 'won' : ''}>{id
          ? <button onClick={() => setSlot(i)} aria-label={t.profile.change(textOf(id).name)}>{medal(id)}<strong>{textOf(id).name}</strong></button>
          : <button onClick={() => setSlot(i)}><Icon name="estrella" /><span>{t.profile.frame}</span></button>}
        </li>
      ))}</ul>
      {slot !== null && (
        <Sheet title={t.profile.frame} onClose={() => setSlot(null)}>
          {framed[slot] && <button className="btn" onClick={() => put(null)}>{t.profile.unframe}</button>}
          {choices.length ? <ul className="feats choices">{choices.map((id) => <li key={id} className="won"><button aria-pressed={framed.includes(id)} onClick={() => put(id)}>{medal(id)}<span className="what"><strong>{textOf(id).name}</strong><span>{textOf(id).how}</span></span></button></li>)}</ul> : <><p>{t.profile.nothing}</p><a className="btn" href={href('logros')}>{t.logros.title}</a></>}
        </Sheet>
      )}
    </section>
  )
}

const SHOWN = ['felt', 'back', 'chinos'] as const satisfies readonly Slot[]

function Wearing() {
  const { t } = useI18n()
  const [settings] = useStored('settings'), progress = useUnlocked(), me = useAvatar()
  const clothes = (['outfit', ...GARMENTS] as const).flatMap((slot) => { const id = worn(slot, settings[slot], progress); return id && id !== 'propio' ? [<li key={slot}><small>{t.prizes.slots[slot]}</small><strong>{nameOf(t, slot, id)}</strong></li>] : [] })
  const sample = <S extends Slot>(slot: S) => { const id = worn(slot, settings[slot], progress) as PrizeIds[S]; return <li key={slot}>{SAMPLE[slot](id)}<span><small>{t.prizes.slots[slot]}</small><strong>{nameOf(t, slot, id)}</strong></span></li> }
  return <section><h2>{t.profile.wearing}</h2>{me && <div className="clothes"><MyFigure who={me} label={t.profile.whole} /><ul>{clothes.length ? clothes : <li><strong>{t.prizes.names.outfit.propio}</strong></li>}</ul></div>}<ul className="wearing">{SHOWN.map((slot) => sample(slot))}</ul><a className="btn" href={href('logros', 'premios')}>{t.profile.changePrizes}</a><a className="btn" href={href('mercado')}><Icon name="cesta" />{t.market.go}</a></section>
}

/** Cuánto se lleva de cada cosa, siempre con lo conseguido de verdad. */
function Collection() {
  const { t } = useI18n()
  const progress = useProgress(), { dossier } = progress
  const logros = achieved(progress)
  const rows = [
    ['logros', 'estrella', t.logros.title, logros.won, logros.total],
    ['familias', 'olivo', t.clans.title, CHARACTERS.filter((c) => hasMet(dossier, c.id)).length, CHARACTERS.length],
    ['alacena', 'alacena', t.souvenirs.title, CHARACTERS.filter((c) => knows(dossier, c.id, 'victoria')).length, CHARACTERS.length],
    ['logros/premios', 'chincheta', t.prizes.title, SLOTS.reduce((n, s) => n + earned(s, progress).length, 0), SLOTS.reduce((n, s) => n + shown(s, progress).length, 0)],
  ] as const
  return <section><h2>{t.profile.collection}</h2><ul className="owned">{rows.map(([path, icon, name, have, all]) => <li key={path}><a href={href(path)}><Icon name={icon} /><strong>{name}</strong><span>{t.logros.of(have, all)}</span><Icon name="adelante" /></a></li>)}</ul></section>
}
