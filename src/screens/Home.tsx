import { useState } from 'react'
import { SKILL_ORDER, SKILLS, type SkillId } from '../ai'
import { go, href } from '../app/router'
import { castFor } from '../content/characters'
import { createGame, randomSeed } from '../engine'
import { recordMatch } from '../ranking/ranking'
import { useStored } from '../storage/useStored'
import { Icon, Segmented, Sheet } from '../ui/bits'
import { PlayingCard } from '../ui/PlayingCard'
import { Portrait } from '../ui/Portrait'

export function Home() {
  const [game, setGame] = useStored('game')
  const [ranking, setRanking] = useStored('ranking')
  const [settings] = useStored('settings')
  const [lessons] = useStored('lessons')
  const [skill, setSkill] = useState<SkillId>('aprendiz')
  const [chicas, setChicas] = useState<1 | 2>(1)
  const [leaving, setLeaving] = useState(false)

  const start = () => {
    const seed = randomSeed()
    const rules = { chicasToWin: chicas, alVerStake: settings.alVerStake, allTied: settings.allTied }
    setGame({ skill, seed, state: createGame({ seed, rules }) })
    go('mesa')
  }
  const leave = () => {
    if (game) setRanking(recordMatch(ranking, { at: new Date().toISOString(), skill: game.skill, won: false, chicas: game.state.chicas }))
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
            <p>Vas {game.state.scores[0]} a {game.state.scores[1]} contra nivel {SKILLS[game.skill].name}.</p>
            <a className="btn primary" href={href('mesa')}>Seguir la partida</a>
            <button className="btn quiet" onClick={() => setLeaving(true)}>Abandonar</button>
          </section>
        ) : (
          <section className="panel">
            <h2>Echar una partida</h2>
            <div className="skills" role="radiogroup" aria-label="Dificultad">
              {SKILL_ORDER.map((id) => <button key={id} role="radio" aria-checked={skill === id} onClick={() => setSkill(id)}><strong>{SKILLS[id].name}</strong><small>{SKILLS[id].description}</small></button>)}
            </div>
            <Segmented label="Duración" value={chicas} onChange={setChicas} options={[{ value: 1, label: 'Una chica' }, { value: 2, label: 'Dos ganadas' }]} />
            <button className="btn primary" onClick={start}>Sentarse a la mesa</button>
          </section>
        )}
        {lessons.length === 0 && <a className="invite" href={href('aprender')}><Icon name="libro" /><span><strong>¿No has jugado nunca?</strong><small>Empieza por la primera lección</small></span></a>}
        <a className="invite" href={href('anotador')}><Icon name="lapiz" /><span><strong>¿Jugáis con cartas de verdad?</strong><small>Lleva aquí la cuenta de la partida</small></span></a>
      </div>
      {leaving && <Sheet title="¿Abandonar la partida?" onClose={() => setLeaving(false)}><p>Contará como derrota en el ranking.</p><div className="stack"><button className="btn danger" onClick={leave}>Abandonar</button><button className="btn" onClick={() => setLeaving(false)}>Seguir jugando</button></div></Sheet>}
    </div>
  )
}
