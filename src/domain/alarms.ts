export interface Alarm { id: string; at: number; label: string }

/** La prossima volta che l'orologio segnerà "HH:MM": oggi, o domani se è già passata. */
export function nextAt(time: string, now: number): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)
  if (!match) return null
  const date = new Date(now)
  date.setHours(Number(match[1]), Number(match[2]), 0, 0)
  if (date.getTime() <= now) date.setDate(date.getDate() + 1)
  return date.getTime()
}

export const isAlarms = (v: unknown): v is Alarm[] =>
  Array.isArray(v) && v.every((a) => typeof a?.id === 'string' && Number.isFinite(a.at) && typeof a.label === 'string')
