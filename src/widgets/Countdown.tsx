import { useState } from 'react'
import { daysUntil } from '../domain/dates'
import { useNow } from '../hooks/useNow'
import { useStored } from '../hooks/useStored'
import { t, type Lang } from '../i18n/t'

interface Goal { id: string; label: string; date: string }
const isGoals = (v: unknown): v is Goal[] =>
  Array.isArray(v) && v.every((g) => typeof g?.id === 'string' && typeof g.label === 'string' && Number.isFinite(Date.parse(g.date)))

export function Countdown({ lang }: { lang: Lang }) {
  const now = useNow()
  const [list, setList] = useStored<Goal[]>('countdowns', [], isGoals)
  const [label, setLabel] = useState('')
  const [date, setDate] = useState('')
  const left = (days: number) =>
    days === 0 ? t(lang, 'isToday') : `${t(lang, days < 0 ? 'ago' : days === 1 ? 'leftOne' : 'leftMany')} ${Math.abs(days)} ${t(lang, Math.abs(days) === 1 ? 'day' : 'days')}`
  return (
    <div className="countdown">
      <form onSubmit={(e) => {
        e.preventDefault()
        if (!date) return
        setList([...list, { id: crypto.randomUUID(), label: label.trim(), date }])
        setLabel('')
        setDate('')
      }}>
        <input aria-label={t(lang, 'waitingFor')} placeholder={t(lang, 'waitingFor')} maxLength={80} value={label} onChange={(e) => setLabel(e.target.value)} />
        <input type="date" required aria-label={t(lang, 'date')} value={date} onChange={(e) => setDate(e.target.value)} />
        <button type="submit" className="primary">{t(lang, 'add')}</button>
      </form>
      <ul className="thoughts">
        {[...list].sort((a, b) => a.date.localeCompare(b.date)).map((g) => (
          <li key={g.id}>
            <span><strong>{g.label}</strong> {left(daysUntil(g.date, now))}</span>
            <button type="button" aria-label={t(lang, 'remove')} onClick={() => setList(list.filter((x) => x.id !== g.id))}>×</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
