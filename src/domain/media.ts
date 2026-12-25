export interface YouTubeRef { video?: string; list?: string }

const VIDEO = /^[A-Za-z0-9_-]{11}$/
const LIST = /^[A-Za-z0-9_-]{12,64}$/
const HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']

const parseUrl = (text: string): URL | null => {
  try { return new URL(text) } catch { return null }
}

/** Ricava gli id da un link di YouTube; null per tutto il resto. */
export function parseYouTube(text: string): YouTubeRef | null {
  const raw = text.trim()
  const url = parseUrl(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`)
  if (!url || !/^https?:$/.test(url.protocol) || url.username || url.password || url.port) return null
  const param = (name: string, shape: RegExp) => {
    const value = url.searchParams.get(name)
    return value && shape.test(value) ? value : undefined
  }
  const list = param('list', LIST)
  let video: string | undefined
  if (url.hostname === 'youtu.be') video = url.pathname.slice(1)
  else if (!HOSTS.includes(url.hostname)) return null
  else if (url.pathname === '/watch') video = param('v', VIDEO)
  else if (url.pathname.startsWith('/shorts/')) video = url.pathname.slice('/shorts/'.length)
  else if (url.pathname === '/playlist') return list ? { list } : null
  return video && VIDEO.test(video) ? { video, list } : null
}

/** L'indirizzo del player si compone solo da id già controllati, mai dal testo incollato. */
export const embedUrl = ({ video, list }: YouTubeRef) =>
  `https://www.youtube-nocookie.com/embed/${video ?? 'videoseries'}${list ? `?list=${list}` : ''}`

/** Solo https e senza credenziali; null per tutto il resto. */
export function streamUrl(text: string): string | null {
  const url = parseUrl(text.trim())
  return url && url.protocol === 'https:' && !url.username && !url.password ? url.href : null
}
