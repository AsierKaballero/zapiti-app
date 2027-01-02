import { describe, expect, it } from 'vitest'
import { createRandom, honestSenas, viewFor, type SenaId } from '../engine'
import { NEUTRAL, sameSkill, winChance, type SkillId } from '../ai'
import { EXPRESSION_IDS, LocalTable, SenaChannel, type TableSnapshot } from '.'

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
    const t = new LocalTable({ skills: sameSkill('maestro'), seed: 7 })
    run(t, 8000, () => expect(t.getSnapshot().watched).toBeNull())
  })

  it('el compañero hace su seña cuando le miras', () => {
    const t = new LocalTable({ skills: sameSkill('aprendiz'), seed: 7 })
    t.send({ type: 'look', at: 2 })
    const seen = new Set<SenaId>()
    run(t, 6000, () => { const w = t.getSnapshot().watched; if (w?.sena) seen.add(w.sena) })
    expect([...seen]).toEqual(honestSenas(t.save().hand.cards[2].concat(t.save().hand.rounds.flatMap((r) => r.plays.filter((p) => p.seat === 2).map((p) => p.card)))).slice(0, 2))
  })

  it('se pueden cazar señas de los rivales', () => {
    let caught = 0
    for (let seed = 0; seed < 20; seed++) {
      const t = new LocalTable({ skills: sameSkill('parroquiano'), seed })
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
        const t = new LocalTable({ skills: sameSkill(skill), seed })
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
      const t = new LocalTable({ skills: sameSkill('experto'), seed })
      const dealt = t.save().hand.cards[2]
      t.send({ type: 'look', at: 2 })
      run(t, 9000, () => { const w = t.getSnapshot().watched; if (w?.sena) expect(honestSenas(dealt)).toContain(w.sena) })
    }
  })

  it('juega una partida entera de principio a fin', () => {
    const t = new LocalTable({ skills: sameSkill('aprendiz'), seed: 11, rules: { chicasToWin: 1 } })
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
    const t = new LocalTable({ skills: sameSkill('aprendiz'), seed: 3 })
    run(t, 9000)
    const copy = new LocalTable({ skills: sameSkill('aprendiz'), seed: 99, resume: JSON.parse(JSON.stringify(t.save())) })
    expect(copy.getSnapshot().view).toEqual(t.getSnapshot().view)
  })
})

describe('ritmo y conversación', () => {
  it('«Listo» acaba la espera de las señas, y sin espera no hace nada', () => {
    const waits = (seed: number) => { const t = new LocalTable({ skills: sameSkill('maestro'), seed }); t.tick(1000); return t }
    const seed = Array.from({ length: 20 }, (_, i) => i).find((s) => waits(s).getSnapshot().waiting === 'senas')!
    const [slow, fast] = [waits(seed), waits(seed)]
    fast.send({ type: 'hurry' })
    expect(fast.getSnapshot()).toMatchObject({ waiting: null, canAct: true })
    expect(slow.getSnapshot().canAct).toBe(false)
    const before = fast.getSnapshot()
    fast.send({ type: 'hurry' })
    expect(fast.getSnapshot()).toBe(before)
  })

  it('tu compañero contesta a cada consigna', () => {
    const t = new LocalTable({ skills: sameSkill('maestro'), seed: 7 })
    t.tick(100)
    t.send({ type: 'say', phrase: 'voy-a-ti' })
    run(t, 700)
    expect(t.getSnapshot().bubbles).toContainEqual(expect.objectContaining({ seat: 2, speech: 'vale' }))
  })

  /** Hace una seña de `ms` mirando a tu compañero y devuelve todo lo que se vio. */
  const sign = (seed: number, ms: number, look: 2 | null = 2) => {
    const t = new LocalTable({ skills: sameSkill('maestro'), seed })
    t.send({ type: 'look', at: look })
    const after: TableSnapshot[] = []
    t.send({ type: 'sena', sena: 'nada' })
    run(t, ms, () => after.push(t.getSnapshot()))
    t.send({ type: 'sena-end' })
    run(t, 2500, () => after.push(t.getSnapshot()))
    return { t, after }
  }

  it('la seña dura lo que la mantienes, y tu compañero siempre aclara si la ha visto', () => {
    const rate = (ms: number) => {
      let seen = 0
      for (let seed = 0; seed < 40; seed++) {
        const { t, after } = sign(seed, ms)
        const reply = after.find((s) => s.senaReply)?.senaReply
        const logged = t.log()[0].events.some((e) => e.type === 'sena' && e.seat === 0 && e.seenBy.includes(2))
        expect(reply).toBe(logged ? 'vista' : 'perdida')
        if (logged) seen++
      }
      return seen / 40
    }
    expect(rate(2500)).toBeGreaterThan(rate(300) + 0.2)
  })

  it('el aviso se ve al soltar la seña, por mucho que la hayas mantenido', () => {
    for (let seed = 0; seed < 30; seed++) expect(sign(seed, 3900).after.some((x) => x.senaReply && !x.mySena)).toBe(true)
  })

  it('asiente si le miras y, si no, te lo dice', () => {
    const all = (look: 2 | null) => Array.from({ length: 30 }, (_, seed) => sign(seed, 3000, look).after).filter((a) => a.some((s) => s.senaReply === 'vista'))
    const looked = all(2), away = all(null)
    expect(looked.length).toBeGreaterThan(0)
    expect(away.length).toBeGreaterThan(0)
    looked.forEach((a) => expect(a.some((s) => s.watched?.nod)).toBe(true))
    away.forEach((a) => expect(a.some((s) => s.bubbles.some((b) => b.seat === 2 && 'speech' in b && b.speech === 'visto'))).toBe(true))
  })
})

describe('gestos que delatan', () => {
  /** Parte de los faroles claros de un rival en que, mirándole o no, se le ve el gesto o se le oye su frase. */
  const telling = (skill: SkillId, looking = true, hands = 130) => {
    const style = { play: { ...NEUTRAL, bluff: 6 }, shows: 'farol' as const }
    let bets = 0, seen = 0, heard = 0
    for (let seed = 0; seed < hands; seed++) {
      const t = new LocalTable({ skills: sameSkill(skill), styles: [style, style, style], seed })
      for (let i = 0; i < 150; i++) {
        t.tick(100)
        const { view, canAct } = t.getSnapshot()
        if (view.phase.startsWith('fin')) break
        const by = view.pending?.by
        if (by === 1 || by === 3) {
          if (winChance({ view: viewFor(t.save(), by), senas: [], rivalTrust: 0 }, 100, createRandom(seed)) > 0.4) break
          t.send({ type: 'look', at: looking ? by : null })
          bets++
          let saw = false, said = false
          run(t, 1800, () => {
            const { watched, bubbles } = t.getSnapshot()
            saw ||= !!watched?.tell
            said ||= bubbles.some((b) => b.seat === by && 'speech' in b && b.speech === 'delata')
          })
          expect(saw && said).toBe(false)
          if (saw) seen++
          if (said) heard++
          break
        }
        if (view.legal.alVer) t.send({ type: 'al-ver', play: true })
        else if (view.legal.answer) t.send({ type: 'answer', answer: 'quiero' })
        else if (view.legal.play && canAct) t.send({ type: 'play', card: view.cards[0] })
      }
    }
    expect(bets).toBeGreaterThan(8)
    return { seen: seen / bets, heard: heard / bets, any: (seen + heard) / bets }
  }

  it('en las ligas bajas se les nota mucho más que en las altas', () => {
    expect(telling('aprendiz').any).toBeGreaterThan(telling('experto').any + 0.3)
  }, 20000)

  it('se delatan con el gesto o con la frase, y la frase se oye sin mirarles', () => {
    const looking = telling('aprendiz', true, 500), away = telling('aprendiz', false, 500)
    expect(looking.seen).toBeGreaterThan(0.2)
    expect(looking.heard).toBeGreaterThan(0.2)
    expect(away.seen).toBe(0)
    expect(away.heard).toBeGreaterThan(0.2)
  }, 20000)

  it('sin mirarle no se ve', () => {
    const t = new LocalTable({ skills: sameSkill('aprendiz'), seed: 4 })
    run(t, 9000, () => expect(t.getSnapshot().watched).toBeNull())
  })
})

describe('contar una seña de un rival', () => {
  /** Mira al asiento 1 hasta cazarle una seña. */
  const caught = (skill: SkillId = 'aprendiz') => {
    for (let seed = 0; seed < 60; seed++) {
      const t = new LocalTable({ skills: sameSkill(skill), seed })
      t.send({ type: 'look', at: 1 })
      for (let i = 0; i < 90 && !t.getSnapshot().tellable.length; i++) t.tick(100)
      if (t.getSnapshot().tellable.length) return t
    }
    throw new Error('sin señas')
  }
  const avisos = (t: LocalTable) => t.log().at(-1)!.events.filter((e) => e.type === 'aviso')

  it('solo se puede si la has visto, y una vez', () => {
    const blind = new LocalTable({ skills: sameSkill('aprendiz'), seed: 1 })
    run(blind, 4000, () => expect(blind.getSnapshot().tellable).toEqual([]))
    blind.send({ type: 'aviso', about: { from: 1, sena: 'cuatro' } })
    expect(avisos(blind)).toHaveLength(0)

    const t = caught()
    const [about] = t.getSnapshot().tellable
    expect(about.from).toBe(1)
    t.send({ type: 'aviso', about })
    t.send({ type: 'aviso', about })
    expect(avisos(t)).toHaveLength(1)
    expect(t.getSnapshot().tellable).not.toContainEqual(about)
    expect(t.getSnapshot().bubbles).toContainEqual(expect.objectContaining({ seat: 0, about }))
    run(t, 700)
    expect(t.getSnapshot().bubbles.some((b) => b.seat === 2 && 'speech' in b && ['vale', 'ya-la-vi'].includes(b.speech))).toBe(true)
  })

  it('las de tu compañero no se cuentan', () => {
    const t = new LocalTable({ skills: sameSkill('aprendiz'), seed: 7 })
    t.send({ type: 'look', at: 2 })
    run(t, 6000, () => expect(t.getSnapshot().tellable).toEqual([]))
    expect(t.getSnapshot().seen.length).toBeGreaterThan(0)
  })

  it('al reanudar la partida, lo contado sigue contado', () => {
    const t = caught()
    const [about] = t.getSnapshot().tellable
    t.send({ type: 'aviso', about })
    const again = new LocalTable({ skills: sameSkill('aprendiz'), seed: 1, resume: t.save(), log: t.log() })
    expect(again.getSnapshot().seen).toContainEqual(about)
    expect(again.getSnapshot().tellable).not.toContainEqual(about)
  })

  it('el compañero la tiene en cuenta: teme más a quien lleva el 4 de bastos', () => {
    const view = viewFor(new LocalTable({ skills: sameSkill('aprendiz'), seed: 3 }).save(), 2)
    const chance = (told: boolean) => winChance({ view, senas: told ? [{ from: 1, sena: 'cuatro', told: true }] : [], rivalTrust: 0 }, 3000, createRandom(5))
    expect(view.cards).not.toContain('4-bastos')
    expect(chance(true)).toBeLessThan(chance(false) - 0.03)
  })
})

describe('expresiones', () => {
  const table = (seed: number) => new LocalTable({ skills: sameSkill('maestro'), seed })

  it('no cambian nada del juego', () => {
    for (let seed = 0; seed < 6; seed++) {
      const [quiet, chatty] = [table(seed), table(seed)]
      for (let i = 0; i < 400; i++) {
        if (i % 20 === 0) chatty.send({ type: 'express', id: EXPRESSION_IDS[(i / 20) % EXPRESSION_IDS.length] })
        for (const t of [quiet, chatty]) { t.tick(100); const { view, canAct } = t.getSnapshot(); if (view.legal.play && canAct) t.send({ type: 'play', card: view.cards[0] }) }
      }
      expect(chatty.save()).toEqual(quiet.save())
      expect(chatty.log()).toEqual(quiet.log())
    }
  })

  it('lo convidado queda delante de quien miras, o de tu compañero, hasta acabar la mano', () => {
    const t = table(4)
    t.send({ type: 'express', id: 'aceitunas' })
    expect(t.getSnapshot()).toMatchObject({ treats: [{ item: 'aceitunas', from: 0, to: 2 }], canExpress: false })
    t.send({ type: 'express', id: 'pitarra' })
    expect(t.getSnapshot().treats).toHaveLength(1)
    const replies = new Set<string>()
    run(t, 2600, () => t.getSnapshot().bubbles.forEach((b) => { if ('express' in b && b.seat === 2) replies.add(b.express) }))
    expect([...replies]).toEqual(['gracias'])
    t.send({ type: 'look', at: 1 })
    t.send({ type: 'express', id: 'pitarra' })
    expect(t.getSnapshot().treats.map((x) => x.to)).toEqual([2, 1])
  })

  it('un bot saluda al empezar la partida, solo entonces y sin cambiar nada', () => {
    const greeting = { seat: 1, id: 'dicho-olivar' } as const
    const said = (t: LocalTable) => { let n = false; run(t, 2500, () => { n ||= t.getSnapshot().bubbles.some((b) => 'express' in b && b.express === greeting.id && b.seat === 1) }); return n }
    const t = new LocalTable({ skills: sameSkill('maestro'), seed: 4, greeting }), plain = table(4)
    expect(said(t)).toBe(true)
    run(plain, 2500)
    expect(t.save()).toEqual(plain.save())
    run(t, 6000)
    expect(t.log()[0].events.length).toBeGreaterThan(0)
    expect(said(new LocalTable({ skills: sameSkill('maestro'), seed: 4, greeting, resume: t.save(), log: t.log() }))).toBe(false)
  })
})

describe('tu compañero cuenta lo que cree ver', () => {
  const avisos = (t: LocalTable) => t.log().flatMap((h) => h.events.filter((e) => e.type === 'aviso' && e.seat === 2))
  const table = (seed: number, eye: number, skill: SkillId = 'aprendiz') => {
    const style = { play: NEUTRAL, shows: 'farol' as const, sight: { eye, boast: 0 } }
    return new LocalTable({ skills: sameSkill(skill), styles: [style, style, style], seed })
  }
  /** Avisos en los primeros segundos de muchas manos. */
  const heard = (eye: number, skill?: SkillId) => Array.from({ length: 60 }, (_, seed) => { const t = table(seed, eye, skill); run(t, 7000); return avisos(t).length }).reduce((a, b) => a + b, 0)
  const spoken = (eye: number) => {
    for (let seed = 0; ; seed++) {
      const t = table(seed, eye)
      for (let i = 0; i < 90 && !avisos(t).length; i++) t.tick(100)
      if (avisos(t).length) return t
    }
  }

  it('habla de los rivales, diciendo lo seguro que está, y tú lo sabes desde entonces', () => {
    const t = spoken(1), [event] = avisos(t)
    if (event.type !== 'aviso') throw new Error('no es un aviso')
    expect([1, 3]).toContain(event.about.from)
    expect(event.about.sure).toBeDefined()
    const { bubbles, seen, tellable } = t.getSnapshot()
    expect(bubbles).toContainEqual(expect.objectContaining({ seat: 2, about: event.about }))
    expect(seen).toContainEqual({ ...event.about, told: true })
    expect(tellable).toEqual([])
  })

  it('con mejor ojo cuenta más, y contra expertos cualquiera cuenta menos', () => {
    expect(heard(1)).toBeGreaterThan(heard(0.25))
    expect(heard(0.25)).toBeGreaterThan(heard(0.25, 'experto'))
  })

  it('si le convidas mientras cuenta una seña, te lo agradece al acabar', () => {
    const t = spoken(1)
    t.send({ type: 'express', id: 'pitarra' })
    let thanked = false
    run(t, 5500, () => { thanked ||= t.getSnapshot().bubbles.some((b) => b.seat === 2 && 'express' in b) })
    expect(thanked).toBe(true)
  })

  it('en la partida guiada se calla', () => {
    const style = { play: NEUTRAL, shows: 'farol' as const, sight: null }
    for (let seed = 0; seed < 20; seed++) { const t = new LocalTable({ skills: sameSkill('aprendiz'), styles: [style, style, style], seed }); run(t, 7000); expect(avisos(t)).toEqual([]) }
  })

  it('al reanudar se acuerda de lo que contó, sin repetirlo', () => {
    const t = spoken(1)
    const again = new LocalTable({ skills: sameSkill('aprendiz'), seed: 1, resume: t.save(), log: t.log() })
    expect(again.getSnapshot().seen).toEqual(t.getSnapshot().seen)
    run(again, 3000)
    const said = avisos(again).map((e) => e.type === 'aviso' && `${e.about.from}${e.about.sena}`)
    expect(new Set(said).size).toBe(said.length)
  })
})
