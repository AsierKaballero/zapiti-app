import { expect, it } from 'vitest'
import { DEFAULTS, Storage } from './storage'

const from = (data: Record<string, unknown>) => new Storage({ read: (k) => (k in data ? JSON.stringify(data[k]) : null), write: (k, v) => { data[k] = JSON.parse(v) } })

it('quien viene de la versión anterior conserva lo suyo y estrena lo nuevo con su valor por defecto', () => {
  const s = from({ settings: { name: 'Pilar', pace: 0.6, table3d: false } })
  expect(s.get('settings')).toMatchObject({ name: 'Pilar', pace: 0.6, table3d: false, sound: true, vibration: true, felt: 'verde' })
  expect(s.get('daily')).toEqual(DEFAULTS.daily)
})

it('lo guardado roto no impide abrir la app', () => {
  const s = new Storage({ read: () => '{roto', write: () => {} })
  expect(s.get('settings')).toEqual(DEFAULTS.settings)
})
