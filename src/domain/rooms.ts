import type { MessageKey } from '../i18n/t'
import type { Mix } from './audio'

export interface Room { id: string; nameKey: MessageKey; background: string; mix: Mix }

export const ROOMS: Room[] = [
  { id: 'library', nameKey: 'roomLibrary', background: '/backgrounds/library.webp', mix: { piano: 0.6, rain: 0.5 } },
  { id: 'cafe', nameKey: 'roomCafe', background: '/backgrounds/cafe.webp', mix: { jazz: 0.6, bar: 0.35 } },
  { id: 'garden', nameKey: 'roomGarden', background: '/backgrounds/garden.webp', mix: { flute: 0.5, river: 0.5 } },
  { id: 'beach', nameKey: 'roomBeach', background: '/backgrounds/beach.webp', mix: { beach: 0.7 } },
  { id: 'night', nameKey: 'roomNight', background: '/backgrounds/night.webp', mix: { koto: 0.6, wind: 0.3 } },
]
