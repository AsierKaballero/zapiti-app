import { useState } from 'react'
import { sameSkill, SKILL_ORDER, SKILLS, topRival, type SkillId, type TableSkills } from '../ai'
import { go, href } from '../app/router'
import { castFor } from '../content/characters'
import { tierName } from '../content/leagues'
import { createGame, FORMATS, randomSeed, type FormatId } from '../engine'
import { skillsFor, tierOf } from '../ranking/leagues'
import { matchWeight, recordMatch } from '../ranking/ranking'
import { useStored } from '../storage/useStored'
import { Icon, Segmented, Sheet } from '../ui/bits'
import { LeagueBadge } from '../ui/LeagueBadge'
import { PlayingCard } from '../ui/PlayingCard'
import { Portrait } from '../ui/Portrait'

const SEATS = [[1, 'Tu compañero'], [0, 'Rival de la derecha'], [2, 'Rival de la izquierda']] as const

const FORMAT_HINTS: Record<FormatId, string> = {
  rapida: '4 repartos, uno por jugador. Gana la pareja con más chinos. Vale la mitad en el ranking.',
  chica: 'Gana la primera pareja que llega a 30 chinos.',
  dos: 'Gana la primera pareja que se lleva dos chicas.',
}

export function Home() {
  const [game, setGame] = useStored('game')
  const [ranking, setRanking] = useStored('ranking')
  const [settings] = useStored('settings')
  const [lessons] = useStored('lessons')
  const [chosen, setChosen] = useState<TableSkills | null>(null)
  const tier = tierOf(ranking)
  /** Sin elegir nada, la mesa la pone la liga. */
  const skills = chosen ?? skillsFor(tier)
  const [format, setFormat] = useState<FormatId>('chica')
  const [leaving, setLeaving] = useState(false)

  const start = () => {
    const seed = randomSeed()
    const rules = { ...FORMATS[format], alVerStake: settings.alVerStake, allTied: settings.allTied }
    setGame({ skills, seed, state: createGame({ seed, rules }) })
    go('mesa')
  }
  const leave = () => {
    if (game) setRanking(recordMatch(ranking, { at: new Date().toISOString(), skills: game.skills, weight: matchWeight(game.state.rules), won: false, chicas: game.state.chicas }))
    setGame(null)
    setLeaving(false)
  }

  return (
    <div className="home">
      <header className="hero">
        <a className="icon-btn settings" href={href('ajustes')} aria-label="Ajustes"><Icon name="ajustes" /></a>
        <div className="hero-cards" aria-hidden="true"><PlayingCard card="1-espadas" /><PlayingCard card="7-copas" /><PlayingCard card="4-bastos" /></div>
        <h1>Zápiti</h1>
        <p>El juego de cartas de la Sierra de Gata</p>
      </header>
      <div className="page">
        {game ? (
          <section className="panel resume">
            <div className="cast">{castFor(game.seed).map((c) => <Portrait key={c.id} who={c} glance="frente" />)}</div>
            <h2>Te esperan en la mesa</h2>
            <p>Vas {game.state.scores[0]} a {game.state.scores[1]} contra nivel {SKILLS[topRival(game.skills)].name}.</p>
            <a className="btn primary" href={href('mesa')}>Seguir la partida</a>
            <button className="btn quiet" onClick={() => setLeaving(true)}>Abandonar</button>
          </section>
        ) : (
          <section className="panel">
            <h2>Echar una partida</h2>
            {ranking.streak > 1 && <p className="streak-line on"><Icon name="racha" />Llevas {ranking.streak} victorias seguidas</p>}
            <div className="skills" role="radiogroup" aria-label="Dificultad">
              <button className="by-league" role="radio" aria-checked={!chosen} onClick={() => setChosen(null)}><LeagueBadge tier={tier} /><span><strong>Según tu liga</strong><small>{tierName(tier)}. Los rivales mejoran cuando subes</small></span></button>
              {SKILL_ORDER.map((id) => <button key={id} role="radio" aria-checked={!!chosen?.every((s) => s === id)} onClick={() => setChosen(sameSkill(id))}><strong>{SKILLS[id].name}</strong><small>{SKILLS[id].description}</small></button>)}
            </div>
            <details className="custom">
              <summary>Elegir el nivel de cada uno</summary>
              {SEATS.map(([seat, label]) => (
                <label key={seat}>{label}
                  <select value={skills[seat]} onChange={(e) => setChosen(skills.map((s, i) => (i === seat ? (e.target.value as SkillId) : s)) as unknown as TableSkills)}>
                    {SKILL_ORDER.map((id) => <option key={id} value={id}>{SKILLS[id].name}</option>)}
                  </select>
                </label>
              ))}
            </details>
            <Segmented label="Duración" value={format} onChange={setFormat} options={[{ value: 'rapida', label: 'Rápida' }, { value: 'chica', label: 'Una chica' }, { value: 'dos', label: 'Dos ganadas' }]} />
            <p className="hint" role="status">{FORMAT_HINTS[format]}</p>
            <button className="btn primary" onClick={start}>Sentarse a la mesa</button>
          </section>
        )}
        {lessons.length === 0 && <a className="invite" href={href('aprender')}><Icon name="libro" /><span><strong>¿No has jugado nunca?</strong><small>Empieza por la primera lección</small></span></a>}
        <a className="invite" href={href('anotador')}><Icon name="lapiz" /><span><strong>¿Jugáis con cartas de verdad?</strong><small>Lleva aquí la cuenta de la partida</small></span></a>
      </div>
      {leaving && <Sheet title="¿Abandonar la partida?" onClose={() => setLeaving(false)}><p>Contará como derrota en el ranking{ranking.streak > 1 && ` y perderás tu racha de ${ranking.streak} victorias`}.</p><div className="stack"><button className="btn danger" onClick={leave}>Abandonar</button><button className="btn" onClick={() => setLeaving(false)}>Seguir jugando</button></div></Sheet>}
    </div>
  )
}
