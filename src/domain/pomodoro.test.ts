import { expect, it } from 'vitest'
import { cancel, idle, pause, resume, sanitize, start, tick } from './pomodoro'

const d = { work: 25, short: 5, long: 15, every: 4 }

it('avvio', () => {
  expect(start(idle(d), d, 0, 'x')).toMatchObject({ status: 'running', endsAt: 1_500_000, goal: 'x' })
})
it('non completa prima della fine', () => {
  expect(tick(start(idle(d), d, 0), d, 1_499_999).completed).toBeNull()
})
it('dopo una sospensione completa una volta sola e propone la pausa', () => {
  const r = tick(start(idle(d), d, 0, 'x'), d, 9_000_000)
  expect(r.completed).toEqual({ phase: 'work', minutes: 25, goal: 'x', at: 1_500_000 })
  expect(r.timer).toMatchObject({ phase: 'short', status: 'idle', leftMs: 300_000, done: 1 })
  expect(tick(r.timer, d, 9_999_999).completed).toBeNull()
})
it('la quarta sessione porta alla pausa lunga', () => {
  const r = tick(start({ ...idle(d), done: 3 }, d, 0), d, 1_500_000)
  expect(r.timer.phase).toBe('long')
})
it('dopo la pausa si torna al lavoro', () => {
  const r = tick(start({ ...idle(d), phase: 'short', leftMs: 300_000, done: 1 }, d, 0), d, 300_000)
  expect(r.timer).toMatchObject({ phase: 'work', done: 1 })
})
it('pausa e ripresa', () => {
  const t = resume(pause(start(idle(d), d, 0), 60_000), 600_000)
  expect(t.endsAt).toBe(2_040_000)
})
it('annulla senza contare', () => {
  const t = cancel(start({ ...idle(d), done: 2 }, d, 0), d)
  expect(t).toMatchObject({ status: 'idle', phase: 'work', leftMs: 1_500_000, done: 2 })
})
it('durate ricondotte ai limiti', () => {
  expect(sanitize({ work: 0, short: -3, long: 999, every: NaN })).toEqual({ work: 1, short: 1, long: 180, every: 4 })
  expect(sanitize({})).toEqual(d)
})
