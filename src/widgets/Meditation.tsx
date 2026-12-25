import { useEffect, useState } from 'react'
import { load, save } from '../domain/storage'
import { t, type Lang, type MessageKey } from '../i18n/t'

const MINUTES = [1, 3, 5] as const
const MANTRAS: MessageKey[] = ['mantra1', 'mantra2', 'mantra3']
const PHRASES: MessageKey[] = ['guide1', 'guide2', 'guide3', 'guide4']
const isString = (v: unknown): v is string => typeof v === 'string'

export function Meditation({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const [mantra, setMantra] = useState(() => load('mantra', '', isString))
  const [run, setRun] = useState<{ start: number; minutes: number } | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!run) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [run])

  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [onClose])

  const elapsed = run ? (now - run.start) / 1000 : 0
  useEffect(() => { if (run && elapsed >= run.minutes * 60) onClose() }, [run, elapsed, onClose])

  const inhale = elapsed % 10 < 4
  // Ogni 20 secondi cambia la frase; una su due è il mantra, se c'è.
  const step = Math.floor(elapsed / 20)
  const phrase = mantra && step % 2 === 1 ? mantra : t(lang, PHRASES[(mantra ? step / 2 : step) % PHRASES.length | 0])

  return (
    <div role="dialog" aria-modal="true" aria-label={t(lang, 'meditate')} className="meditation">
      {run ? (
        <>
          {/* Al primo istante nessuna classe: il cerchio parte da piccolo e la transizione si vede. */}
          <div className={`breath ${elapsed ? (inhale ? 'in' : 'out') : ''}`}><span>{t(lang, inhale ? 'inhale' : 'exhale')}</span></div>
          <p className="phrase">{phrase}</p>
        </>
      ) : (
        <div className="setup">
          <h2>{t(lang, 'meditate')}</h2>
          <label htmlFor="mantra">{t(lang, 'yourMantra')}</label>
          <input id="mantra" value={mantra} maxLength={80} autoFocus onChange={(e) => { setMantra(e.target.value); save('mantra', e.target.value) }} />
          <div className="row">
            {MANTRAS.map((key) => (
              <button key={key} type="button" onClick={() => { setMantra(t(lang, key)); save('mantra', t(lang, key)) }}>{t(lang, key)}</button>
            ))}
          </div>
          <div className="row">
            {MINUTES.map((m) => (
              <button key={m} type="button" className="primary" onClick={() => { const at = Date.now(); setNow(at); setRun({ start: at, minutes: m }) }}>
                {m} {t(lang, m === 1 ? 'minute' : 'minutes')}
              </button>
            ))}
          </div>
        </div>
      )}
      <button type="button" autoFocus={!!run} onClick={onClose}>{t(lang, 'skip')}</button>
    </div>
  )
}
