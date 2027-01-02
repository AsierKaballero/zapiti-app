/**
 * Sonidos de la mesa. Se fabrican con el sintetizador del navegador: no hay archivos que descargar
 * y funcionan sin conexión. Solo suena lo que pasa: no hay ruido de fondo. Grabaciones de verdad pueden sustituirlos uno a uno sin tocar a quien los pide.
 */
export type SoundId = 'baraja' | 'roce' | 'golpe' | 'nudillos' | 'chinos' | 'murmullo' | 'aplauso' | 'lamento' | 'campana' | 'loza' | 'tamboril' | 'maullido'

let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null
let on = true

/** Los navegadores solo dejan sonar tras un toque: se crea en el primero. */
function audio(): AudioContext | null {
  if (!on || typeof AudioContext === 'undefined') return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    return ctx
  } catch { return null }
}

interface Hit { at?: number; dur: number; gain: number; freq: number; to?: number; q?: number; type?: BiquadFilterType }

/** Ruido filtrado: roces, golpes y voces lejanas. */
function hiss(a: AudioContext, { at = 0, dur, gain, freq, to = freq, q = 1, type = 'bandpass' }: Hit, attack = 0.004) {
  const t = a.currentTime + at, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
  src.buffer = noise; src.loop = true
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(a.destination); src.start(t, Math.random()); src.stop(t + dur + 0.02)
}
/** Tono que se apaga: madera y metal. */
function tone(a: AudioContext, { at = 0, dur, gain, freq, to = freq }: Hit, wave: OscillatorType = 'sine') {
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain()
  o.type = wave; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02)
}

/** `force`, de 0 a 1: una mata suena más que un cuatro falso. */
const MAKE: Record<SoundId, (a: AudioContext, force: number) => void> = {
  baraja: (a) => { for (let i = 0; i < 9; i++) hiss(a, { at: i * 0.035 + (i > 4 ? 0.12 : 0), dur: 0.05, gain: 0.10, freq: 2600 + i * 90, q: 0.8 }) },
  roce: (a) => hiss(a, { dur: 0.16, gain: 0.07, freq: 1800, to: 4200, q: 0.7 }, 0.05),
  golpe: (a, k) => { tone(a, { dur: 0.13 + k * 0.08, gain: 0.22 + k * 0.4, freq: 150 - k * 35, to: 62 }); hiss(a, { dur: 0.05, gain: 0.16 + k * 0.2, freq: 1500, q: 0.6 }); tone(a, { dur: 0.05, gain: 0.05 + k * 0.05, freq: 420, to: 300 }, 'triangle') },
  nudillos: (a) => { for (const at of [0, 0.13]) { tone(a, { at, dur: 0.09, gain: 0.34, freq: 210, to: 110 }); hiss(a, { at, dur: 0.03, gain: 0.14, freq: 900 }) } },
  chinos: (a, k) => { for (let i = 0; i < 2 + Math.round(k * 5); i++) for (const f of [1, 2.42]) tone(a, { at: i * 0.075 + Math.random() * 0.02, dur: 0.16, gain: 0.045 / f, freq: (2300 + Math.random() * 500) * f }) },
  murmullo: (a, k) => { for (let i = 0; i < 5; i++) hiss(a, { at: Math.random() * 0.5, dur: 0.35 + Math.random() * 0.3, gain: 0.03 + k * 0.05, freq: 300 + Math.random() * 500, q: 4 }, 0.12) },
  aplauso: (a, k) => { for (let i = 0; i < 10 + k * 26; i++) hiss(a, { at: 0.05 + Math.random() * (0.6 + k * 0.7), dur: 0.035, gain: 0.03 + Math.random() * 0.05, freq: 1000 + Math.random() * 1100, q: 1.4 }) },
  campana: (a) => { for (const [i, base] of [392, 494, 392, 587].entries()) for (const [f, g] of [[.5, .05], [1, .09], [1.19, .045], [1.5, .03], [2, .035], [2.74, .015]]) tone(a, { at: i * .42, dur: 1.9 / f ** .5, gain: g, freq: base * f }) },
  loza: (a) => { tone(a, { dur: 0.10, gain: 0.16, freq: 190, to: 120 }); for (const f of [1150, 1840]) tone(a, { at: 0.01, dur: 0.14, gain: 0.035, freq: f, to: f * 0.97 }) },
  /** Cuatro compases de flauta y tamboril. */
  tamboril: (a) => {
    for (let i = 0; i < 8; i++) { const at = i * .26, k = i % 2 ? .6 : 1; tone(a, { at, dur: .14, gain: .26 * k, freq: 175, to: 105 }); hiss(a, { at, dur: .06, gain: .10 * k, freq: 1900, q: .7 }) }
    for (const [i, f] of [784, 880, 988, 784, 1047, 988, 880, 784].entries()) { tone(a, { at: i * .26, dur: .25, gain: .05, freq: f }, 'triangle'); hiss(a, { at: i * .26, dur: .2, gain: .012, freq: f * 2, q: 6 }, .03) }
  },
  maullido: (a) => { tone(a, { dur: .18, gain: .05, freq: 520, to: 860 }, 'triangle'); tone(a, { at: .16, dur: .34, gain: .06, freq: 860, to: 430 }, 'triangle') },
  lamento: (a, k) => { for (const f of [330, 262, 392]) hiss(a, { at: Math.random() * 0.1, dur: 0.75, gain: 0.05 + k * 0.05, freq: f * 1.25, to: f * 0.8, q: 9 }, 0.15) },
}

export function play(id: SoundId, force = 0.5): void {
  const a = audio()
  if (a) MAKE[id](a, Math.min(1, Math.max(0, force)))
}

export const setSound = (enabled: boolean): void => { on = enabled }

/** Vibra donde se pueda: el iPhone no lo permite a las páginas web. */
export const vibrate = (pattern: number | number[]): void => { if (navigator.userActivation?.hasBeenActive === false) return; try { navigator.vibrate?.(pattern) } catch { /* sin permiso */ } }
