import { expect, it } from 'vitest'
import { sinAmontonar } from './regalos'

it('los regalos del mismo rincón se turnan y los demás se quedan', () => {
  expect(sinAmontonar(['tabla', 'vareo', 'frutas'], 0)).toEqual(['tabla', 'vareo'])
  expect(sinAmontonar(['tabla', 'vareo', 'frutas'], 1)).toEqual(['vareo', 'frutas'])
  expect(sinAmontonar(['frutas', 'miel'], 1)).toEqual(['frutas', 'miel'])
})
