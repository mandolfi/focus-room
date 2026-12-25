import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { en } from '../i18n/en'
import { ROOMS } from './rooms'

it('da 4 a 5 stanze con id unici', () => {
  expect(ROOMS.length).toBeGreaterThanOrEqual(4)
  expect(ROOMS.length).toBeLessThanOrEqual(5)
  expect(new Set(ROOMS.map((r) => r.id)).size).toBe(ROOMS.length)
})
it.each(ROOMS)('$id: sfondo, volumi e nome validi', (room) => {
  expect(existsSync(`public${room.background}`)).toBe(true)
  for (const v of Object.values(room.mix)) {
    expect(v).toBeGreaterThanOrEqual(0)
    expect(v).toBeLessThanOrEqual(1)
  }
  expect(en[room.nameKey]).toBeTruthy()
})
