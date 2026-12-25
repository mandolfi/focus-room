export interface Durations { work: number; short: number; long: number; every: number }
export type Phase = 'work' | 'short' | 'long'
export interface Timer {
  phase: Phase
  status: 'idle' | 'running' | 'paused'
  endsAt: number | null
  leftMs: number
  done: number
  goal: string
}
export interface Completed { phase: Phase; minutes: number; goal: string; at: number }

export const DEFAULT_DURATIONS: Durations = { work: 25, short: 5, long: 15, every: 4 }

const fit = (n: number | undefined, fallback: number, max: number) =>
  Number.isFinite(n) ? Math.min(Math.max(Math.round(n!), 1), max) : fallback

export const sanitize = (d: Partial<Durations>): Durations => ({
  work: fit(d.work, 25, 180),
  short: fit(d.short, 5, 180),
  long: fit(d.long, 15, 180),
  every: fit(d.every, 4, 12),
})

export const idle = (d: Durations, phase: Phase = 'work', done = 0, goal = ''): Timer => ({
  phase, status: 'idle', endsAt: null, leftMs: d[phase] * 60_000, done, goal,
})

export function start(t: Timer, d: Durations, now: number, goal = t.goal): Timer {
  const leftMs = d[t.phase] * 60_000
  return { ...t, status: 'running', endsAt: now + leftMs, leftMs, goal }
}

export const pause = (t: Timer, now: number): Timer =>
  t.status === 'running' ? { ...t, status: 'paused', leftMs: Math.max(t.endsAt! - now, 0), endsAt: null } : t

export const resume = (t: Timer, now: number): Timer =>
  t.status === 'paused' ? { ...t, status: 'running', endsAt: now + t.leftMs } : t

export const cancel = (t: Timer, d: Durations): Timer => idle(d, 'work', t.done)

export function tick(t: Timer, d: Durations, now: number): { timer: Timer; completed: Completed | null } {
  if (t.status !== 'running' || now < t.endsAt!) return { timer: t, completed: null }
  const completed = { phase: t.phase, minutes: d[t.phase], goal: t.goal, at: t.endsAt! }
  const done = t.phase === 'work' ? t.done + 1 : t.done
  const next: Phase = t.phase !== 'work' ? 'work' : done % d.every === 0 ? 'long' : 'short'
  return { timer: idle(d, next, done, next === 'work' ? '' : t.goal), completed }
}
