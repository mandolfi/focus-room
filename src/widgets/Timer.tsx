import { useState } from 'react'
import type { Durations, Phase } from '../domain/pomodoro'
import type { Pomodoro } from '../hooks/usePomodoro'
import { MAX_GOAL } from '../domain/bridge'
import { clock } from '../domain/clock'
import { t, type Lang, type MessageKey } from '../i18n/t'

const PHASE: Record<Phase, MessageKey> = { work: 'phaseWork', short: 'phaseShort', long: 'phaseLong' }
const FIELDS: [keyof Durations, MessageKey][] = [
  ['work', 'phaseWork'], ['short', 'phaseShort'], ['long', 'phaseLong'], ['every', 'every'],
]

type Draft = [string, (goal: string) => void]

export function Timer({ lang, pomodoro, draft: shared }: { lang: Lang; pomodoro: Pomodoro; draft?: Draft }) {
  const { timer, durations, leftMs } = pomodoro
  const local = useState('')
  const [goal, setGoal] = shared ?? local
  // Il testo che si sta scrivendo in un campo durata, anche se ancora non valido.
  const [draft, setDraft] = useState<{ key: keyof Durations; text: string } | null>(null)
  const idle = timer.status === 'idle'
  const time = clock(leftMs)

  return (
    <div className="timer">
      <p className="phase">{t(lang, PHASE[timer.phase])}</p>
      <p className="time" role="timer">{time}</p>
      {idle && timer.phase === 'work' ? (
        <form onSubmit={(e) => { e.preventDefault(); pomodoro.start(goal); setGoal('') }}>
          <label htmlFor="goal">{t(lang, 'goalLabel')}</label>
          <input id="goal" value={goal} maxLength={MAX_GOAL} placeholder={t(lang, 'goalPlaceholder')} onChange={(e) => setGoal(e.target.value)} />
          <button type="submit" className="primary">{t(lang, 'start')}</button>
        </form>
      ) : (
        <>
          {timer.goal && timer.phase === 'work' && <p className="goal">{timer.goal}</p>}
          {goal && <p className="next-goal">{t(lang, 'nextGoal')}: {goal}</p>}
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
              <input type="number" min={1} max={key === 'every' ? 12 : 180}
                value={draft?.key === key ? draft.text : durations[key]}
                onBlur={() => setDraft(null)}
                onChange={(e) => {
                  const text = e.target.value
                  setDraft({ key, text })
                  const n = Number(text)
                  if (text && n >= 1 && n <= (key === 'every' ? 12 : 180)) pomodoro.setDurations({ ...durations, [key]: n })
                }} />
            </label>
          ))}
        </details>
      )}
    </div>
  )
}
