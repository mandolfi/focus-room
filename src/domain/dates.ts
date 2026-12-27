const pad = (n: number) => String(n).padStart(2, '0')

export const dayKey = (at: number) => {
  const d = new Date(at)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** La settimana è identificata dal suo lunedì. */
export const weekKey = (at: number) => {
  const d = new Date(at)
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7), 12).getTime())
}

export const daysUntil = (date: string, now: number) =>
  Math.round((Date.parse(date) - Date.parse(dayKey(now))) / 86_400_000)

export const timeKey = (at: number) => `${pad(new Date(at).getHours())}:${pad(new Date(at).getMinutes())}`
