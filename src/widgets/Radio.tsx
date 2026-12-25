import { useEffect, useRef, useState, type FormEvent } from 'react'
import { loudness } from '../domain/audio'
import { streamUrl } from '../domain/media'
import { COUNTRIES, fetchStations, guessCountry, isCountry, type Country, type Station } from '../domain/stations'
import { load, save } from '../domain/storage'
import { t, type Lang } from '../i18n/t'

const isString = (v: unknown): v is string => typeof v === 'string'
const isVolume = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= 1

/** Una diretta in pausa continuerebbe a scaricare: si stacca la sorgente. */
const release = (audio: HTMLAudioElement | null) => {
  if (!audio) return
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
}

export function Radio({ lang }: { lang: Lang }) {
  const [address, setAddress] = useState(() => load('radio', '', isString))
  const [volume, setVolume] = useState(() => load('radioVolume', 0.5, isVolume))
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState<'radioInvalid' | 'radioFailed' | null>(null)
  const player = useRef<HTMLAudioElement | null>(null)
  const [country, setCountry] = useState<Country>(() => load('radioCountry', guessCountry(), isCountry))
  const [found, setFound] = useState<{ country: Country; stations: Station[] } | null>(null)
  const stations = found?.country === country ? found.stations : null

  useEffect(() => {
    const controller = new AbortController()
    fetchStations(country, controller.signal).then(
      (list) => setFound({ country, stations: list }),
      () => { if (!controller.signal.aborted) setFound({ country, stations: [] }) },
    )
    return () => controller.abort()
  }, [country])
  const regions = new Intl.DisplayNames([lang], { type: 'region' })

  const stop = () => {
    release(player.current)
    player.current = null
    setPlaying(false)
  }
  useEffect(() => () => { release(player.current); player.current = null }, [])

  const start = (text: string) => {
    stop()
    const url = streamUrl(text)
    setError(url ? null : 'radioInvalid')
    if (!url) return
    const audio = new Audio(url)
    const fail = () => {
      if (player.current !== audio) return // già fermato o sostituito
      stop()
      setError('radioFailed')
    }
    audio.addEventListener('error', fail)
    audio.addEventListener('ended', fail)
    audio.volume = loudness(volume)
    player.current = audio
    setPlaying(true)
    save('radio', url)
    audio.play()?.catch(fail)
  }

  const play = (e: FormEvent) => {
    e.preventDefault()
    if (playing) stop()
    else start(address)
  }

  const changeVolume = (v: number) => {
    setVolume(v)
    save('radioVolume', v)
    if (player.current) player.current.volume = loudness(v)
  }

  return (
    <div className="media">
      <label className="channel">
        {t(lang, 'country')}
        <select value={country} onChange={(e) => { const next = e.target.value as Country; setCountry(next); save('radioCountry', next) }}>
          {COUNTRIES.map((c) => <option key={c} value={c}>{regions.of(c)}</option>)}
        </select>
      </label>
      {stations === null && <p>{t(lang, 'stationsLoading')}</p>}
      {stations?.length === 0 && <p>{t(lang, 'stationsFailed')}</p>}
      <div className="stations">
        {stations?.map((s) => (
          <button key={s.url} type="button" aria-pressed={playing && address === s.url}
            onClick={() => { setAddress(s.url); start(s.url) }}>{s.name}</button>
        ))}
      </div>
      <form noValidate onSubmit={play}>
        <input type="text" inputMode="url" value={address} aria-label={t(lang, 'radioLink')} placeholder={t(lang, 'radioLink')}
          onChange={(e) => { setAddress(e.target.value); setError(null); stop() }} />
        <button type="submit" className="primary">{t(lang, playing ? 'stop' : 'play')}</button>
      </form>
      <label className="channel">
        {t(lang, 'volume')}
        <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => changeVolume(Number(e.target.value))} />
      </label>
      {error && <p role="alert">{t(lang, error)}</p>}
    </div>
  )
}
