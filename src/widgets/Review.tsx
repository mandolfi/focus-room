import { DAY_QUESTIONS, WEEK_QUESTIONS, written, type Reviews } from '../domain/daily'
import { dayKey, weekKey } from '../domain/dates'
import { t, type Lang } from '../i18n/t'

interface Props { lang: Lang; now: number; data: Reviews; time: string; onTime: (t: string) => void; onChange: (d: Reviews) => void }

export function Review({ lang, now, data, time, onTime, onChange }: Props) {
  // Dal venerdì alla domenica si chiude anche la settimana.
  const weekend = [5, 6, 0].includes(new Date(now).getDay())
  const form = (scope: 'days' | 'weeks', key: string, questions: readonly (typeof DAY_QUESTIONS[number] | typeof WEEK_QUESTIONS[number])[]) =>
    questions.map((q) => (
      <label key={q}>
        {t(lang, q)}
        <textarea rows={2} maxLength={500} value={data[scope][key]?.[q] ?? ''}
          onChange={(e) => onChange({ ...data, [scope]: { ...data[scope], [key]: { ...data[scope][key], [q]: e.target.value } } })} />
      </label>
    ))
  const past = Object.keys(data.days).filter((d) => d < dayKey(now) && written(data.days[d])).sort().reverse().slice(0, 10)
  return (
    <div className="review">
      {form('days', dayKey(now), DAY_QUESTIONS)}
      {weekend && <><h3>{t(lang, 'weekReview')}</h3>{form('weeks', weekKey(now), WEEK_QUESTIONS)}</>}
      <label className="channel">{t(lang, 'reviewAt')}<input type="time" value={time} onChange={(e) => onTime(e.target.value)} /></label>
      {past.length > 0 && (
        <details>
          <summary>{t(lang, 'pastReviews')}</summary>
          {past.map((d) => <p key={d}><strong>{d}</strong><br />{DAY_QUESTIONS.map((q) => data.days[d][q]).filter(Boolean).join(' · ')}</p>)}
        </details>
      )}
    </div>
  )
}
