import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { go, href, swap } from '../../app/router'
import { characterOf } from '../../content/characters'
import { goodIdOf, STALL_IDS, STALLS, type Good, type StallId } from '../../content/market'
import type { PrizeIds, Slot } from '../../content/prizes'
import type { Paseo, Tocado } from '../../escena/paseo'
import { useI18n } from '../../i18n/useI18n'
import { onSale, owns } from '../../market/purse'
import { play, setSound, type SoundId } from '../../sound/sound'
import { useAvatar, useOutfit, useOwn, useTraits } from '../../storage/useAvatar'
import { Icon } from '../../ui/bits'
import { MyPortrait } from '../../ui/MyPortrait'
import { Pirritas } from '../../ui/Pirritas'
import { nameOf } from '../Prizes'
import { Photo } from './photos'
import { Deal, PurseButton, useShop } from './shop'
import { besideGood, Strip } from './Strip'

const PlazaViva = lazy(() => import('../../escena/PlazaViva'))
type Kind = Parameters<Paseo['alCharlar']>[1]
/** Cómo suena cada cosa al cogerla. */
const SOUND: Partial<Record<Slot, SoundId>> = { emblem: 'chinos', chinos: 'chinos', back: 'baraja', frame: 'nudillos' }
const KIDS: readonly Kind[] = ['quinto', 'quinta']
/** Lo que dura un bocadillo, en milisegundos. */
const TALK = 3400
const path = (stall: StallId | null, good: Good | null) => ['mercado', ...(stall ? [stall] : []), ...(good ? [goodIdOf(good).replace('/', '-')] : [])]

/**
 * El mercado, paseando por él. La dirección dice dónde se está: la plaza, un puesto o un artículo en la mano. Así el botón de atrás
 * del teléfono deja el artículo, se aparta del puesto y sale del mercado, en ese orden.
 */
export function Live({ stall, good, onFail }: { stall: StallId | null; good: Good | null; onFail: () => void }) {
  const { t } = useI18n(), { mine, settings, setSettings, best, funds } = useShop()
  const me = useAvatar(), own = useOwn(), who = me ?? own, traits = useTraits(who), ropa = useOutfit()
  const root = useRef<HTMLDivElement>(null), plaza = useRef<Paseo | null>(null), turn = useRef(0), deep = useRef(0)
  const [ready, setReady] = useState(false), [says, setSays] = useState<{ at: string; text: string; n: number } | null>(null)
  /** Lo último que ha dicho el tendero de lo que se tiene en la mano: va en el panel, para no taparlo. */
  const [spoken, setSpoken] = useState({ of: '', text: '' })
  const level = good ? 2 : stall ? 1 : 0
  const visitor = useMemo(() => ({ id: who.id, ropa, rasgos: traits, retrato: () => root.current?.querySelector<HTMLImageElement>('.my-face img')?.src ?? '' }), [who.id, ropa, traits])

  const say = useCallback((at: string, text: string) => setSays({ at, text, n: ++turn.current }), [])
  /** Va turnando las frases, para no repetir la misma dos veces seguidas. */
  const next = (lines: readonly string[]) => lines[++turn.current % lines.length]
  useEffect(() => { if (!says) return; const id = setTimeout(() => setSays(null), TALK + says.text.length * 25); return () => clearTimeout(id) }, [says])
  useEffect(() => { setSound(settings.sound) }, [settings.sound])
  useEffect(() => { deep.current = Math.min(deep.current, level) }, [level])
  const greeting = stall && t.market.stalls[stall].says
  useEffect(() => { if (!ready) return; const id = setTimeout(() => (greeting ? say(`tendero:${stall}`, greeting) : setSays(null)), greeting ? 500 : 0); return () => clearTimeout(id) }, [ready, stall, greeting, say])

  const into = (...to: string[]) => { deep.current++; go(...to) }
  const up = () => { if (deep.current) { deep.current--; history.back() } else swap(...path(good ? stall : null, null)) }
  const pick = (g: Good) => {
    if (good) swap(...path(stall, g)); else into(...path(stall, g))
    play(SOUND[g.slot] ?? 'roce', .2)
    const have = owns(mine, goodIdOf(g)), later = !have && !onSale(g, best), short = !have && !later && g.price > funds
    plaza.current?.tendero(later || short ? 'hombros' : 'ofrece'); setSpoken({ of: goodIdOf(g), text: next(later ? t.market.live.later : short ? t.market.live.short : t.market.live.pick) })
  }
  /** Pasa a lo de al lado sin dejarlo antes en el mostrador. */
  const step = (d: 1 | -1) => { if (stall && good) pick(besideGood(stall, good, d)) }
  const sold = () => { if (!good) return; play('chinos', 1); setTimeout(() => play('aplauso', .35), 500); void plaza.current?.paga(good.price); setSpoken({ of: goodIdOf(good), text: next(t.market.live.sold) }) }
  const chat = (i: number, kind: Kind, touched = false) => {
    const music = plaza.current?.musico(i), { live } = t.market
    if (touched) play(music ? 'tamboril' : kind === 'gato' ? 'maullido' : 'murmullo', .2)
    say(`vecino:${i}`, music ? live.music : kind === 'gato' ? live.cat : next(KIDS.includes(kind) ? live.kids : live.folk))
  }
  const touch = (what: Tocado) => {
    if ('vecino' in what) chat(what.vecino, what.tipo, true)
    else if (what.puesto !== stall) { if (stall) swap(...path(what.puesto, null)); else into(...path(what.puesto, null)) }
    else if (greeting) say(`tendero:${stall}`, greeting)
  }
  const beside = (d: 1 | -1) => stall && STALL_IDS[STALL_IDS.indexOf(stall) + d]
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as Element).closest('dialog')) return
    if (e.key === 'Escape' && level) up()
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return
    if (good) { step(d); return }
    const to = beside(d); if (!stall) plaza.current?.anda(d); else if (to) swap(...path(to, null))
  }

  const title = good ? nameOf(t, good.slot, good.id as PrizeIds[Slot]) : stall ? t.market.stalls[stall].name : t.market.title
  return (
    <div ref={root} className={`plaza ${ready ? 'lista' : ''} ${good ? 'en-mano' : ''}`} onKeyDown={onKey}>
      <Suspense><PlazaViva who={visitor} stall={stall} good={good} onPlaza={(p) => { plaza.current = p }} onTouch={touch} onChat={chat} onPass={step} onReady={() => setReady(true)} onFail={onFail} /></Suspense>
      <div className="plaza-poster" aria-hidden={ready}><Photo of={stall ?? 'plaza'} />{!ready && <p role="status">{t.market.live.loading}</p>}</div>
      <span className="my-face" hidden><MyPortrait who={who} /></span>
      <header data-arriba>
        {level ? <button className="round" onClick={up} aria-label={good ? t.market.live.leave : t.common.back}><Icon name="atras" /></button> : <a className="round" href={href()} aria-label={t.common.back}><Icon name="atras" /></a>}
        <h1>{title}</h1>
        {!level && <button className="round" onClick={() => setSettings({ ...settings, marketList: true })} aria-label={t.market.live.list} title={t.market.live.list}><Icon name="lista" /></button>}
        <PurseButton />
      </header>
      {ready && <>
        {!stall && STALL_IDS.map((id) => <button key={id} className="sign" data-ancla={`puesto:${id}`} onClick={() => into(...path(id, null))}>{t.market.stalls[id].name}</button>)}
        {stall && !good && STALLS[stall].goods.map((g: Good) => {
          const id = goodIdOf(g), have = owns(mine, id), name = nameOf(t, g.slot, g.id as PrizeIds[Slot])
          return <button key={id} className={`ticket de-${g.slot}`} data-ancla={`pieza:${id}`} onClick={() => pick(g)} aria-label={`${name}, ${have ? t.market.yours : t.market.coins(g.price)}`}><span>{have ? <><Icon name="hecho" />{t.market.yours}</> : onSale(g, best) ? <Pirritas n={g.price} /> : <Icon name="candado" />}</span></button>
        })}
        {says && !good && <p key={says.n} className="bubble plaza-says" data-ancla={says.at} role="status"><span>{says.text}</span></p>}
      </>}
      <footer data-abajo>
        {good ? <div className="deal">
          <div className="pass"><button className="round" onClick={() => step(-1)} aria-label={t.market.live.before}><Icon name="atras" /></button><small>{t.market.live.turn}</small><button className="round" onClick={() => step(1)} aria-label={t.market.live.after}><Icon name="adelante" /></button></div>
          {spoken.of === goodIdOf(good) && <p className="spoken" role="status"><strong>{characterOf(STALLS[stall!].keeper).name}</strong> {spoken.text}</p>}<Deal key={goodIdOf(good)} good={good} onBuy={sold} /><Strip stall={stall!} good={good} onPick={(g) => { if (g !== good) pick(g) }} />
        </div>
          : stall ? <div className="stall-bar">{([-1, 1] as const).map((d) => { const to = beside(d); return <button key={d} className="round" disabled={!to} onClick={() => to && swap(...path(to, null))} aria-label={d < 0 ? t.market.live.previous : t.market.live.next}><Icon name={d < 0 ? 'atras' : 'adelante'} /></button> })}<p><strong>{characterOf(STALLS[stall].keeper).name}</strong><small>{t.market.live.touch}</small></p></div>
          : <p className="plaza-hint">{t.market.live.hint}</p>}
      </footer>
    </div>
  )
}
