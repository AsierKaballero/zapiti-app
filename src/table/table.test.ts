import { describe, expect, it } from 'vitest'
import { honestSenas, type SenaId } from '../engine'
import { sameSkill, type SkillId } from '../ai'
import { CANTOS } from '../content/cantos'
import { LocalTable, SenaChannel } from '.'

const calls = CANTOS.comun.bets.map((b) => b.call)

describe('canal de señas', () => {
  it('solo llega a quien está mirando, y solo mientras dura', () => {
    const c = new SenaChannel(4)
    c.look(0, 2)
    c.look(1, 0)
    c.emit(2, 'cuatro', 1000)
    expect(c.perceive(0, 500)?.sena).toBe('cuatro')
    expect(c.perceive(1, 500)).toBeNull()
    expect(c.perceive(3, 500)).toBeNull()
    expect(c.perceive(0, 1000)).toBeNull()
    c.look(0, 1)
    expect(c.perceive(0, 500)).toBeNull()
  })
})

const run = (t: LocalTable, ms: number, each?: () => void) => {
  for (let i = 0; i < ms; i += 100) { t.tick(100); each?.() }
}

describe('mesa local', () => {
  it('sin mirar a nadie no se ve ninguna seña', () => {
    const t = new LocalTable({ calls, skills: sameSkill('maestro'), seed: 7 })
    run(t, 8000, () => expect(t.getSnapshot().watched).toBeNull())
  })

  it('el compañero hace su seña cuando le miras', () => {
    const t = new LocalTable({ calls, skills: sameSkill('aprendiz'), seed: 7 })
    t.send({ type: 'look', at: 2 })
    const seen = new Set<SenaId>()
    run(t, 6000, () => { const w = t.getSnapshot().watched; if (w?.sena) seen.add(w.sena) })
    expect([...seen]).toEqual(honestSenas(t.save().hand.cards[2].concat(t.save().hand.rounds.flatMap((r) => r.plays.filter((p) => p.seat === 2).map((p) => p.card)))).slice(0, 2))
  })

  it('se pueden cazar señas de los rivales', () => {
    let caught = 0
    for (let seed = 0; seed < 20; seed++) {
      const t = new LocalTable({ calls, skills: sameSkill('parroquiano'), seed })
      t.send({ type: 'look', at: 1 })
      let saw = false
      // Se guardan señas para más tarde: hay que mirar más que la ventana inicial.
      run(t, 9000, () => { saw ||= !!t.getSnapshot().watched?.sena })
      if (saw) caught++
    }
    expect(caught).toBeGreaterThan(8)
  })

  it('a más nivel, menos señas se cazan mirando fijamente a un rival', () => {
    const caught = (skill: SkillId) => {
      let hands = 0
      for (let seed = 0; seed < 60; seed++) {
        const t = new LocalTable({ calls, skills: sameSkill(skill), seed })
        t.send({ type: 'look', at: 1 })
        let saw = false
        run(t, 9000, () => { saw ||= !!t.getSnapshot().watched?.sena })
        if (saw) hands++
      }
      return hands / 60
    }
    const [low, , , high] = (['aprendiz', 'parroquiano', 'maestro', 'experto'] as const).map(caught)
    expect(low).toBeGreaterThan(0.8)
    expect(high).toBeLessThan(low - 0.3)
  })

  it('el compañero nunca engaña a quien le mira', () => {
    for (let seed = 0; seed < 30; seed++) {
      const t = new LocalTable({ calls, skills: sameSkill('experto'), seed })
      const dealt = t.save().hand.cards[2]
      t.send({ type: 'look', at: 2 })
      run(t, 9000, () => { const w = t.getSnapshot().watched; if (w?.sena) expect(honestSenas(dealt)).toContain(w.sena) })
    }
  })

  it('juega una partida entera de principio a fin', () => {
    const t = new LocalTable({ calls, skills: sameSkill('aprendiz'), seed: 11, rules: { chicasToWin: 1 } })
    for (let i = 0; i < 60000 && t.getSnapshot().view.phase !== 'fin-partida'; i++) {
      t.tick(200)
      const { view, canAct } = t.getSnapshot()
      if (view.phase === 'fin-mano') t.send({ type: 'deal' })
      else if (view.legal.alVer) t.send({ type: 'al-ver', play: true })
      else if (view.legal.answer) t.send(i % 2 ? { type: 'delegate' } : { type: 'answer', answer: 'quiero' })
      else if (view.legal.play && canAct) t.send({ type: 'play', card: view.cards[0] })
    }
    expect(t.getSnapshot().view.phase).toBe('fin-partida')
  })

  it('se reanuda desde lo guardado', () => {
    const t = new LocalTable({ calls, skills: sameSkill('aprendiz'), seed: 3 })
    run(t, 9000)
    const copy = new LocalTable({ calls, skills: sameSkill('aprendiz'), seed: 99, resume: JSON.parse(JSON.stringify(t.save())) })
    expect(copy.getSnapshot().view).toEqual(t.getSnapshot().view)
  })
})
