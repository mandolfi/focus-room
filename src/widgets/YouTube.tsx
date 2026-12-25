import { useState, type FormEvent } from 'react'
import { embedUrl, parseYouTube } from '../domain/media'
import { load, save } from '../domain/storage'
import { t, type Lang } from '../i18n/t'

const isString = (v: unknown): v is string => typeof v === 'string'

export function YouTube({ lang }: { lang: Lang }) {
  const [link, setLink] = useState(() => load('youtube', '', isString))
  // Vuoto finché non si preme il pulsante: prima non parte nessuna richiesta a YouTube.
  const [src, setSrc] = useState('')
  const [invalid, setInvalid] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const ref = parseYouTube(link)
    setInvalid(!ref)
    if (!ref) return
    setSrc(embedUrl(ref))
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
      {src && <iframe key={src} src={src} title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
    </div>
  )
}
