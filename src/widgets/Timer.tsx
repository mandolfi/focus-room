import { useEffect, useState } from 'react'
import type { Durations, Phase } from '../domain/pomodoro'
import type { Pomodoro } from '../hooks/usePomodoro'
import { t, type Lang, type MessageKey } from '../i18n/t'

const PHASE: Record<Phase, MessageKey> = { work: 'phaseWork', short: 'phaseShort', long: 'phaseLong' }
const FIELDS: [keyof Durations, MessageKey][] = [
  ['work', 'phaseWork'], ['short', 'phaseShort'], ['long', 'phaseLong'], ['every', 'every'],
]

export const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function Timer({ lang, pomodoro }: { lang: Lang; pomodoro: Pomodoro }) {
  const { timer, durations, leftMs } = pomodoro
  const [goal, setGoal] = useState('')
  const idle = timer.status === 'idle'
  const time = clock(leftMs)

  useEffect(() => {
    document.title = idle ? 'Focus Room' : `${time} · Focus Room`
  }, [idle, time])

  return (
    <div className="timer">
      <p className="phase">{t(lang, PHASE[timer.phase])}</p>
      <p className="time" role="timer">{time}</p>
      {idle && timer.phase === 'work' ? (
        <form onSubmit={(e) => { e.preventDefault(); pomodoro.start(goal); setGoal('') }}>
          <label htmlFor="goal">{t(lang, 'goalLabel')}</label>
          <input id="goal" value={goal} maxLength={120} placeholder={t(lang, 'goalPlaceholder')} onChange={(e) => setGoal(e.target.value)} />
          <button type="submit" className="primary">{t(lang, 'start')}</button>
        </form>
      ) : (
        <>
          {timer.goal && timer.phase === 'work' && <p className="goal">{timer.goal}</p>}
          <div className="row">
            {idle && <button type="button" className="primary" onClick={() => pomodoro.start('')}>{t(lang, 'startBreak')}</button>}
            {timer.status === 'running' && <button type="button" onClick={pomodoro.pause}>{t(lang, 'pause')}</button>}
            {timer.status === 'paused' && <button type="button" className="primary" onClick={pomodoro.resume}>{t(lang, 'resume')}</button>}
            <button type="button" onClick={pomodoro.cancel}>{t(lang, 'cancel')}</button>
          </div>
        </>
      )}
      {idle && (
        <details>
          <summary>{t(lang, 'durations')}</summary>
          {FIELDS.map(([key, label]) => (
            <label key={key} className="duration">
              {t(lang, label)}
              <input type="number" min={1} max={key === 'every' ? 12 : 180} value={durations[key]}
                onChange={(e) => pomodoro.setDurations({ ...durations, [key]: e.target.valueAsNumber })} />
            </label>
          ))}
        </details>
      )}
    </div>
  )
}
