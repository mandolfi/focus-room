export const UNITS = {
  length: { km: 1000, m: 1, cm: 0.01, mi: 1609.344, ft: 0.3048, in: 0.0254 },
  weight: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.028349523 },
  volume: { l: 1, ml: 0.001, gal: 3.785411784, cup: 0.2365882365 },
  temperature: { C: 1, F: 1, K: 1 },
}
export type UnitKind = keyof typeof UNITS

export function convert(kind: UnitKind, value: number, from: string, to: string): number {
  if (kind === 'temperature') {
    const c = from === 'F' ? ((value - 32) * 5) / 9 : from === 'K' ? value - 273.15 : value
    return to === 'F' ? (c * 9) / 5 + 32 : to === 'K' ? c + 273.15 : c
  }
  const table = UNITS[kind] as Record<string, number>
  return (value * table[from]) / table[to]
}

export const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'JPY', 'CNY', 'SEK', 'NOK', 'PLN', 'AUD', 'CAD', 'BRL', 'INR']

export const ZONES = ['Europe/Rome', 'Europe/Berlin', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'America/Sao_Paulo',
  'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Shanghai', 'Asia/Tokyo', 'Australia/Sydney']

/** Quanti minuti il fuso è avanti rispetto a UTC in quell'istante (ora legale compresa). */
function offset(zone: string, at: number) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(at).map((p) => [p.type, Number(p.value)]))
  return Math.round((Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) - at) / 60_000)
}

/** "12:00" in un fuso → l'ora corrispondente in un altro, alla data di oggi. */
export function shiftZone(time: string, from: string, to: string, now: number): string {
  const [h, m] = time.split(':').map(Number)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return ''
  const total = (((h * 60 + m - offset(from, now) + offset(to, now)) % 1440) + 1440) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
