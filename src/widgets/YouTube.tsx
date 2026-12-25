import { useEffect, useRef, useState, type FormEvent } from 'react'
import { loudness } from '../domain/audio'
import { embedUrl, parseYouTube, type YouTubeRef } from '../domain/media'
import { load, save } from '../domain/storage'
import { t, type Lang } from '../i18n/t'

const ORIGIN = 'https://www.youtube-nocookie.com'
const isString = (v: unknown): v is string => typeof v === 'string'
const isVolume = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= 1

export function YouTube({ lang }: { lang: Lang }) {
  const [link, setLink] = useState(() => load('youtube', '', isString))
  // Vuoto finché non si preme il pulsante: prima non parte nessuna richiesta a YouTube.
  const [ref, setRef] = useState<YouTubeRef | null>(null)
  const [invalid, setInvalid] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [shown, setShown] = useState(false)
  const [volume, setVolume] = useState(() => load('youtubeVolume', 0.5, isVolume))
  const frame = useRef<HTMLIFrameElement>(null)
  const src = ref && `${embedUrl(ref)}${ref.list ? '&' : '?'}enablejsapi=1&autoplay=1`

  /** I comandi passano al player come messaggi: non serve caricare script di YouTube. */
  const send = (message: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), ORIGIN)
  const command = (func: string, ...args: unknown[]) => send({ event: 'command', func, args })
  const setLevel = (v: number) => command('setVolume', Math.round(loudness(v) * 100))

  useEffect(() => {
    if (!ref) return
    const listen = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow) return
      let data: { event?: string; info?: unknown }
      try { data = JSON.parse(e.data) } catch { return }
      if (data.event === 'onReady') setLevel(volume)
      if (data.event === 'onStateChange' && (data.info === 1 || data.info === 2)) setPlaying(data.info === 1)
      if (data.event === 'onError') {
        setBlocked(true)
        if (ref.list) command('nextVideo')
      }
    }
    window.addEventListener('message', listen)
    return () => window.removeEventListener('message', listen)
  })

  const connect = () => {
    send({ event: 'listening', id: 'focusroom', channel: 'widget' })
    for (const name of ['onReady', 'onStateChange', 'onError']) command('addEventListener', name)
    setLevel(volume)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = parseYouTube(link)
    setInvalid(!next)
    if (!next) return
    setRef(next)
    setBlocked(false)
    setPlaying(true)
    save('youtube', link.trim())
  }

  return (
    <div className="media">
      <form noValidate onSubmit={submit}>
        <input type="text" inputMode="url" value={link} aria-label={t(lang, 'youtubeLink')} placeholder={t(lang, 'youtubeLink')}
          onChange={(e) => setLink(e.target.value)} />
        <button type="submit">{t(lang, 'load')}</button>
      </form>
      {invalid && <p role="alert">{t(lang, 'youtubeInvalid')}</p>}
      {blocked && <p role="alert">{t(lang, 'youtubeBlocked')}</p>}
      {src && (
        <>
          <div className="controls">
            {ref.list && <button type="button" aria-label={t(lang, 'previousTrack')} onClick={() => command('previousVideo')}>⏮</button>}
            <button type="button" className="primary" onClick={() => { command(playing ? 'pauseVideo' : 'playVideo'); setPlaying(!playing) }}>
              {t(lang, playing ? 'mediaPause' : 'mediaPlay')}
            </button>
            {ref.list && <button type="button" aria-label={t(lang, 'nextTrack')} onClick={() => command('nextVideo')}>⏭</button>}
            <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)}>{t(lang, 'showVideo')}</button>
          </div>
          <label className="channel">
            {t(lang, 'volume')}
            <input type="range" min={0} max={1} step={0.05} value={volume}
              onChange={(e) => { const v = Number(e.target.value); setVolume(v); save('youtubeVolume', v); setLevel(v) }} />
          </label>
          <iframe ref={frame} key={src} src={src} title="YouTube" className={shown ? 'shown' : ''} tabIndex={shown ? 0 : -1} onLoad={connect}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        </>
      )}
    </div>
  )
}
