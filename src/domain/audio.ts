export const MUSIC = ['piano', 'jazz', 'flute', 'koto'] as const
export const NOISES = ['beach', 'rain', 'wind', 'river', 'bar'] as const
export const CHANNELS = [...MUSIC, ...NOISES]
export type ChannelId = (typeof CHANNELS)[number]
export type Mix = Partial<Record<ChannelId, number>>

const PLAYLISTS: Partial<Record<ChannelId, string[]>> = { piano: ['piano', 'piano-2', 'piano-3', 'piano-4', 'piano-5'] }
/** I file di un canale, nell'ordine in cui si alternano. */
export const tracks = (id: ChannelId) => PLAYLISTS[id] ?? [id]

/** Dalla posizione della barra (0-1) al volume vero: massimo un quarto, con curva quadratica
    perché l'orecchio distingue di più i cambiamenti a volume basso. */
export const loudness = (position: number) => 0.25 * position * position

export const isMix = (v: unknown): v is Mix =>
  typeof v === 'object' && v !== null && !Array.isArray(v) &&
  Object.entries(v).every(([k, n]) => (CHANNELS as string[]).includes(k) && typeof n === 'number' && n >= 0 && n <= 1)
