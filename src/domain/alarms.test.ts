import { expect, it } from 'vitest'
import { nextAt } from './alarms'

const at = (h: number, m: number, day = 25) => new Date(2026, 11, day, h, m).getTime()

it('più tardi oggi', () => expect(nextAt('16:00', at(10, 0))).toBe(at(16, 0)))
it('orario passato o adesso: domani', () => {
  expect(nextAt('09:30', at(10, 0))).toBe(at(9, 30, 26))
  expect(nextAt('10:00', at(10, 0))).toBe(at(10, 0, 26))
})
it('orario non valido', () => {
  for (const bad of ['', '24:00', '12:60', 'x']) expect(nextAt(bad, at(10, 0))).toBeNull()
})
