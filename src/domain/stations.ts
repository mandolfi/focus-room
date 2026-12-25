import { streamUrl } from './media'

export interface Station { name: string; url: string }

export const COUNTRIES = ['IT', 'DE', 'AT', 'CH', 'FR', 'ES', 'GB', 'US'] as const
export type Country = (typeof COUNTRIES)[number]
export const isCountry = (v: unknown): v is Country => (COUNTRIES as readonly unknown[]).includes(v)

const ZONES: Record<string, Country> = {
  'Europe/Rome': 'IT', 'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH',
  'Europe/Paris': 'FR', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Europe/London': 'GB',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US',
}

/** Il paese si deduce dal fuso orario del computer: nessuna richiesta di posizione. */
export const guessCountry = (zone = Intl.DateTimeFormat().resolvedOptions().timeZone): Country => ZONES[zone] ?? 'IT'

// radio-browser.info: elenco pubblico e gratuito, con più server equivalenti.
const SERVERS = ['de1.api.radio-browser.info', 'de2.api.radio-browser.info', 'at1.api.radio-browser.info']

interface Raw { name?: string; url_resolved?: string; codec?: string; hls?: number }

/** Le cinque stazioni più ascoltate del paese fra quelle che un browser sa suonare. */
export function pickStations(list: Raw[]): Station[] {
  const seen = new Set<string>()
  const out: Station[] = []
  for (const raw of list) {
    const name = raw.name?.trim() ?? ''
    const url = streamUrl(raw.url_resolved ?? '')
    if (!name || !url || raw.hls || !/^(MP3|AAC\+?)$/i.test(raw.codec ?? '') || seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    out.push({ name, url })
    if (out.length === 5) break
  }
  return out
}

export async function fetchStations(country: Country, signal: AbortSignal): Promise<Station[]> {
  const query = `countrycode=${country}&order=clickcount&reverse=true&hidebroken=true&is_https=true&limit=40`
  for (const server of SERVERS) {
    try {
      const response = await fetch(`https://${server}/json/stations/search?${query}`, { signal })
      if (!response.ok) continue
      const found = pickStations(await response.json())
      if (found.length) return found
    } catch (error) {
      if (signal.aborted) throw error
    }
  }
  throw new Error('nessuna stazione')
}
