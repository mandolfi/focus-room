import { useEffect, useState } from 'react'
import { breathAt, MANTRAS, TECHNIQUES, type Technique } from '../domain/meditations'
import { load, save } from '../domain/storage'
import { t, type Lang } from '../i18n/t'

const MINUTES = [1, 3, 5, 10] as const
const isString = (v: unknown): v is string => typeof v === 'string'
const isTechnique = (v: unknown): v is Technique['id'] => TECHNIQUES.some((x) => x.id === v)

export function Meditation({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const [mantra, setMantra] = useState(() => load('mantra', '', isString))
  const [chosen, setChosen] = useState(() => load('technique', 'calm', isTechnique))
  const [run, setRun] = useState<{ start: number; minutes: number } | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const technique = TECHNIQUES.find((x) => x.id === chosen)!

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
  const total = run ? run.minutes * 60 : 0
  useEffect(() => { if (run && elapsed >= total) onClose() }, [run, elapsed, total, onClose])

  const { phase, seconds } = breathAt(technique.breath, elapsed)
  // Trattenendo, il cerchio resta com'è: pieno dopo l'inspirazione, piccolo dopo l'espirazione.
  const full = phase === 'inhale' || phase === 'hold'

  let message = ''
  if (run) {
    const list = technique.messages[lang]
    if (technique.path) message = list[Math.min(list.length - 1, Math.floor((elapsed / total) * list.length))]
    else {
      // Ogni 20 secondi cambia la frase; una su due è il mantra, se c'è.
      const step = Math.floor(elapsed / 20)
      message = mantra && step % 2 === 1 ? mantra : list[Math.floor(mantra ? step / 2 : step) % list.length]
    }
  }

  const choose = (text: string) => { setMantra(text); save('mantra', text) }

  return (
    <div role="dialog" aria-modal="true" aria-label={t(lang, 'meditate')} className="meditation">
      {run ? (
        <>
          {/* Al primo istante nessuna classe: il cerchio parte da piccolo e la transizione si vede. */}
          <div className={`breath ${elapsed ? (full ? 'in' : 'out') : ''}`} style={{ transitionDuration: `${seconds}s` }}>
            <span>{t(lang, phase)}</span>
          </div>
          <p className="phrase" key={message}>{message}</p>
          {technique.path && mantra && <p className="empty">{mantra}</p>}
        </>
      ) : (
        <div className="setup">
          <h2>{t(lang, 'meditate')}</h2>
          <div className="techniques">
            {TECHNIQUES.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === chosen} onClick={() => { setChosen(x.id); save('technique', x.id) }}>
                <strong>{x.name[lang]}</strong><small>{x.hint[lang]}</small>
              </button>
            ))}
          </div>
          <label htmlFor="mantra">{t(lang, 'yourMantra')}</label>
          <input id="mantra" value={mantra} maxLength={200} autoFocus onChange={(e) => choose(e.target.value)} />
          <div className="mantras">
            {MANTRAS[lang].map((text) => (
              <button key={text} type="button" onClick={() => choose(text)}>{text}</button>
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
