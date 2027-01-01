import { useState, type ReactNode } from 'react'
import { href } from '../app/router'
import { CLANS, type ClanId } from '../clans/clans'
import { LEGEND_IDS, LEGENDS, NOTEBOOK } from '../content/notebook'
import { SOURCES, type Source } from '../content/sources'
import { stampsOf, VILLAGES } from '../content/villages'
import { learnWord, missing, questionOf, VARIETIES, WORD_IDS, WORDS, type WordId } from '../content/words'
import { LOCALES } from '../i18n'
import { useI18n } from '../i18n/useI18n'
import { hasReached, LEAGUES, tierOf, type LeagueId } from '../ranking/leagues'
import { useStored } from '../storage/useStored'
import { Icon, Page } from '../ui/bits'
import { Stamp, VillageMap } from '../ui/VillageMap'

const PHOTOS = import.meta.glob<string>('../ui/cuaderno/*.webp', { query: '?url', import: 'default', eager: true })
const photoOf = (league: LeagueId) => PHOTOS[`../ui/cuaderno/${league}.webp`]

/** Apartados del cuaderno. Añadir uno pide su componente y sus textos. */
const TABS = { paginas: Pages, pueblos: Villages, palabras: Words, leyendas: Legends } satisfies Record<string, () => ReactNode>
export type NotebookTab = keyof typeof TABS
const isTab = (x: string): x is NotebookTab => Object.hasOwn(TABS, x)

/** Cuaderno de la Sierra: lo que se aprende de la comarca jugando. */
export function Notebook({ tab }: { tab: string }) {
  const { t } = useI18n()
  const open = isTab(tab) ? tab : 'paginas', Section = TABS[open]
  return (
    <Page title={t.notebook.title} back={href('logros')}>
      <nav className="tabs" aria-label={t.notebook.title}>{(Object.keys(TABS) as NotebookTab[]).map((x) => <a key={x} href={href('cuaderno', x)} aria-current={x === open ? 'page' : undefined}>{t.notebook.tabs[x]}</a>)}</nav>
      <p className="lead">{t.notebook.leads[open]}</p>
      <Section />
    </Page>
  )
}

const Cite = ({ source }: { source: Source }) => { const { t } = useI18n(); return <a href={source.url} target="_blank" rel="noreferrer">{t.notebook.source(source.name)}</a> }
/** La liga más alta a la que se ha llegado. */
function useTop(): LeagueId {
  const [{ rating, best }] = useStored('ranking')
  return tierOf({ rating, tier: best }).league
}

/** Una página por liga, que se abre al llegar a ella. */
function Pages() {
  const { t } = useI18n(), top = useTop()
  return (
    <ol className="notebook">{LEAGUES.map(({ id }) => {
      const open = hasReached(id, top), { title, body } = t.notebook.pages[id], league = t.leagues[id].name
      return (
        <li key={id} className={open ? '' : 'locked'}>
          <img src={photoOf(id)} alt="" width="720" height="405" loading="lazy" />
          {open ? <div><small>{t.notebook.league(league)}</small><h2>{title}</h2><p>{body}</p><Cite source={NOTEBOOK[id].source} /></div>
            : <div><p>{t.notebook.locked(league)}</p></div>}
        </li>
      )
    })}</ol>
  )
}

/** El mapa y los sellos: uno por pueblo, con algo comprobado de cada uno. */
function Villages() {
  const { t } = useI18n()
  const [dossier] = useStored('dossier')
  const won = stampsOf(dossier), nameOf = (id: ClanId) => t.clans.names[id].place
  return (
    <>
      <p><strong>{t.notebook.stamps(won.length, CLANS.length)}</strong></p>
      <VillageMap won={won} nameOf={nameOf} label={t.notebook.map} />
      <ul className="stamps">{CLANS.map(({ id }) => {
        const has = won.includes(id), { title, body } = t.notebook.villages[id]
        return (
          <li key={id} className={has ? 'won' : ''}>
            <Stamp id={id} name={nameOf(id)} won={has} />
            {has ? <div><small>{nameOf(id)}</small><h2>{title}</h2><p>{body}</p><Cite source={VILLAGES[id].source} /></div>
              : <div><h2>{nameOf(id)}</h2><p>{t.notebook.stampLocked(t.clans.names[id].name)}</p><a href={href('familias', id)}>{t.notebook.seeFamily}</a></div>}
          </li>
        )
      })}</ul>
    </>
  )
}

/** Palabras de A Fala: se acierta qué quieren decir y quedan apuntadas en las tres hablas. */
function Words() {
  const { t } = useI18n()
  const [known] = useStored('words')
  return (
    <>
      <p><strong>{t.notebook.words.count(known.length, WORD_IDS.length)}</strong></p>
      <WordQuiz />
      {!!known.length && <ul className="words">{WORD_IDS.filter((id) => known.includes(id)).map((id) => <li key={id}><strong>{t.notebook.words.means[id]}</strong><Forms id={id} /></li>)}</ul>}
      <Cite source={SOURCES.diccionariu} />
    </>
  )
}

/** Cómo se dice en cada habla; si coincide en las tres, una sola vez. */
function Forms({ id }: { id: WordId }) {
  const { t } = useI18n(), forms = WORDS[id]
  if (new Set(Object.values(forms)).size === 1) return <p><b lang="fax">{forms.manegu}</b> <small>{t.notebook.words.same}</small></p>
  return <p>{VARIETIES.map((v) => <span key={v}><b lang="fax">{forms[v]}</b> <small>{LOCALES[v].label.split(' (')[0]}</small></span>)}</p>
}

/** La falla se queda sin respuesta y vuelve más tarde. */
function WordQuiz() {
  const { t } = useI18n()
  const [known, set] = useStored('words')
  const [round, setRound] = useState({ id: missing(known)[0] as WordId | undefined, turn: known.length })
  const [picked, setPicked] = useState<WordId | null>(null)
  if (!round.id) return <p className="quiz"><Icon name="hecho" /> {t.notebook.words.done}</p>
  const { id, variety, options } = questionOf(round.id, round.turn), word = WORDS[id][variety], right = picked === id
  const pick = (option: WordId) => { setPicked(option); if (option === id) set(learnWord(known, id)) }
  const next = () => {
    // La siguiente que falte en el orden de la lista; al llegar al final, se vuelve a empezar.
    const left = missing(known), at = WORD_IDS.indexOf(id)
    setRound({ id: left.find((x) => WORD_IDS.indexOf(x) > at) ?? left[0], turn: round.turn + 1 }); setPicked(null)
  }
  return (
    <section className="quiz">
      <small>{t.notebook.words.ask(LOCALES[variety].label.split(' (')[0])}</small>
      <h2 lang="fax">{word}</h2>
      <div className="options">{options.map((o) => <button key={o} disabled={!!picked} className={picked === o ? (right ? 'right' : 'wrong') : ''} onClick={() => pick(o)}>{t.notebook.words.means[o]}</button>)}</div>
      {picked && <div className="quiz-foot" role="status"><strong>{right ? t.notebook.words.right : t.notebook.words.wrong}</strong><button className="btn primary" onClick={next} autoFocus>{t.common.next}</button></div>}
    </section>
  )
}

/** Se cuentan en las ligas más altas. */
function Legends() {
  const { t } = useI18n(), top = useTop()
  return (
    <ol className="legends">{LEGEND_IDS.map((id) => {
      const open = hasReached(id, top), { title, body } = t.notebook.legends[id], league = t.leagues[id].name
      return (
        <li key={id} className={open ? '' : 'locked'}>
          <small>{t.notebook.league(league)}</small>
          {open ? <><h2>{title}</h2><p>{body}</p><Cite source={LEGENDS[id].source} /></> : <p>{t.notebook.legendLocked(league)}</p>}
        </li>
      )
    })}</ol>
  )
}
