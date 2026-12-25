export interface Session { at: number; minutes: number; goal: string }

export const isSessions = (v: unknown): v is Session[] =>
  Array.isArray(v) && v.every((s) => Number.isFinite(s?.at) && Number.isFinite(s.minutes) && typeof s.goal === 'string')

/** L'istante di fine identifica la sessione: due schede aperte non la contano due volte. */
export const addSession = (log: Session[], s: Session): Session[] =>
  log.some((x) => x.at === s.at) ? log : [...log, s]

/** Premi sbloccati: a 25, 100, 250 XP e poi ogni 250. */
export const unlocked = (xp: number) => (xp < 25 ? 0 : xp < 100 ? 1 : xp < 250 ? 2 : 2 + Math.floor(xp / 250))

export const nextThreshold = (xp: number) => (xp < 25 ? 25 : xp < 100 ? 100 : (Math.floor(xp / 250) + 1) * 250)

const dayOf = (at: number) => new Date(at).toDateString()
const previousDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 12)

export function stats(log: Session[], now: number) {
  const days = new Set(log.map((s) => dayOf(s.at)))
  let day = new Date(now)
  if (!days.has(day.toDateString())) day = previousDay(day)
  let streak = 0
  while (days.has(day.toDateString())) { streak++; day = previousDay(day) }
  return {
    xp: log.reduce((sum, s) => sum + s.minutes, 0),
    sessions: log.length,
    goals: log.filter((s) => s.goal).length,
    streak,
  }
}
