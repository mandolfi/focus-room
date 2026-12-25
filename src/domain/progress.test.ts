import { expect, it } from 'vitest'
import { addSession, nextThreshold, stats, unlocked } from './progress'

const day = (d: number, h = 12) => new Date(2026, 11, d, h).getTime()
const s = (at: number, minutes = 25, goal = '') => ({ at, minutes, goal })

it('la stessa sessione non conta due volte', () => {
  const once = addSession([], s(day(1)))
  expect(addSession(once, s(day(1)))).toHaveLength(1)
})
it('soglie: 25, 100, 250 e poi ogni 250', () => {
  expect([0, 24, 25, 99, 100, 250, 499, 500, 750].map(unlocked)).toEqual([0, 0, 1, 1, 2, 3, 3, 4, 5])
  expect([0, 25, 100, 250, 500, 620].map(nextThreshold)).toEqual([25, 100, 250, 500, 750, 750])
})
it('totali', () => {
  expect(stats([s(day(24), 25, 'a'), s(day(25), 50)], day(25, 18))).toEqual({ xp: 75, sessions: 2, goals: 1, streak: 2 })
})
it('giorni di fila: ieri vale ancora, l’altro ieri no', () => {
  const log = [s(day(22)), s(day(23)), s(day(23, 15))]
  expect(stats(log, day(24)).streak).toBe(2)
  expect(stats(log, day(25)).streak).toBe(0)
})
