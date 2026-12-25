import { useEffect, useState } from 'react'
import { nextAt, type Alarm } from '../domain/alarms'
import { useNow } from '../hooks/useNow'
import { t, type Lang } from '../i18n/t'
import { askToNotify, beep, notify, unlock } from '../sound'

const hhmm = (at: number, lang: Lang) => new Date(at).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })

/** Il giorno di una sveglia che non è di oggi: «domani», oppure la data. */
function dayLabel(at: number, now: number, lang: Lang): string {
  const day = new Date(at).toDateString()
  if (day === new Date(now).toDateString()) return ''
  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  return day === tomorrow.toDateString()
    ? new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(1, 'day')
    : new Date(at).toLocaleDateString(lang, { day: 'numeric', month: 'short' })
}

export function Alarms({ lang, alarms, onChange }: { lang: Lang; alarms: Alarm[]; onChange: (a: Alarm[]) => void }) {
  const [time, setTime] = useState('')
  const [label, setLabel] = useState('')
  const now = useNow(5_000)
  return (
    <div className="alarms">
      <form onSubmit={(e) => {
        e.preventDefault()
        const at = nextAt(time, Date.now())
        if (at === null) return
        unlock()
        askToNotify()
        onChange([...alarms, { id: crypto.randomUUID(), at, label: label.trim() }])
        setTime('')
        setLabel('')
      }}>
        <input type="time" required aria-label={t(lang, 'alarmTime')} value={time} onChange={(e) => setTime(e.target.value)} />
        <input aria-label={t(lang, 'reminder')} placeholder={t(lang, 'reminderPlaceholder')} maxLength={120} value={label} onChange={(e) => setLabel(e.target.value)} />
        <button type="submit" className="primary">{t(lang, 'add')}</button>
      </form>
      <ul className="thoughts">
        {[...alarms].sort((a, b) => a.at - b.at).map((a) => (
          <li key={a.id}>
            <span><strong>{hhmm(a.at, lang)}</strong> <small>{dayLabel(a.at, now, lang)}</small> {a.label}</span>
            <button type="button" aria-label={t(lang, 'remove')} onClick={() => onChange(alarms.filter((x) => x.id !== a.id))}>×</button>
          </li>
        ))}
      </ul>
      <p className="empty">{t(lang, 'alarmHint')}</p>
    </div>
  )
}

/** L'avviso che compare sopra a tutto, zen compresa, finché non si risponde. */
export function Ringing({ lang, alarms, onChange }: { lang: Lang; alarms: Alarm[]; onChange: (a: Alarm[]) => void }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const check = () => setNow(Date.now())
    const id = setInterval(check, 1000)
    document.addEventListener('visibilitychange', check)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', check) }
  }, [])

  const due = alarms.filter((a) => a.at <= now).sort((a, b) => a.at - b.at)[0]
  const dueId = due && `${due.id}:${due.at}`

  useEffect(() => {
    if (!dueId) return
    notify(due.label || hhmm(due.at, lang))
    beep()
    const id = setInterval(beep, 8000)
    return () => clearInterval(id)
    // Riparte solo quando cambia la sveglia che sta suonando.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [dueId])

  if (!due) return null
  return (
    <div role="alertdialog" aria-labelledby="ringing-text" className="ringing">
      <p id="ringing-text"><strong>{hhmm(due.at, lang)}</strong> {due.label}</p>
      <div className="row">
        <button type="button" className="primary" onClick={() => onChange(alarms.filter((a) => a.id !== due.id))}>{t(lang, 'done')}</button>
        <button type="button" onClick={() => onChange(alarms.map((a) => (a.id === due.id ? { ...a, at: Date.now() + 5 * 60_000 } : a)))}>{t(lang, 'snooze')}</button>
      </div>
    </div>
  )
}
