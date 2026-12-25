export const MUSIC = ['piano', 'jazz', 'flute', 'koto'] as const
export const NOISES = ['beach', 'rain', 'wind', 'river', 'bar'] as const
export const CHANNELS = [...MUSIC, ...NOISES]
export type ChannelId = (typeof CHANNELS)[number]
export type Mix = Partial<Record<ChannelId, number>>

export const isMix = (v: unknown): v is Mix =>
  typeof v === 'object' && v !== null && !Array.isArray(v) &&
  Object.entries(v).every(([k, n]) => (CHANNELS as string[]).includes(k) && typeof n === 'number' && n >= 0 && n <= 1)
