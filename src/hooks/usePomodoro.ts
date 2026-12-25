import { useCallback, useEffect, useRef, useState } from 'react'
import * as p from '../domain/pomodoro'
import { load, save, watch } from '../domain/storage'
import { askToNotify, beep, notify, unlock } from '../sound'

interface Saved { timer: p.Timer; durations: p.Durations }

const isSaved = (v: unknown): v is Saved => {
  const s = v as Saved
  return !!s?.timer && !!s.durations &&
    ['work', 'short', 'long'].includes(s.timer.phase) &&
    ['idle', 'running', 'paused'].includes(s.timer.status) &&
    Number.isFinite(s.timer.leftMs) && Number.isFinite(s.timer.done) && typeof s.timer.goal === 'string' &&
    (s.timer.status !== 'running' || Number.isFinite(s.timer.endsAt))
}

const initial = (): Saved => {
  const fallback = { timer: p.idle(p.DEFAULT_DURATIONS), durations: p.DEFAULT_DURATIONS }
  const saved = load('pomodoro', fallback, isSaved)
  return { timer: saved.timer, durations: p.sanitize(saved.durations) }
}

export function usePomodoro(onWorkDone: (s: p.Completed) => void = () => {}) {
  const [state, setState] = useState(initial)
  const [now, setNow] = useState(() => Date.now())
  const { timer, durations } = state
  // Sempre l'ultima versione: chi ascolta usa dati cambiati dopo l'avvio del timer.
  const workDone = useRef(onWorkDone)
  useEffect(() => { workDone.current = onWorkDone })

  useEffect(() => { save('pomodoro', state) }, [state])
  useEffect(() => watch('pomodoro', isSaved, (s) => { setNow(Date.now()); setState(s) }), [])

  const update = useCallback((fn: (t: p.Timer, d: p.Durations) => p.Timer) => {
    setNow(Date.now())
    setState((s) => ({ ...s, timer: fn(s.timer, s.durations) }))
  }, [])

  useEffect(() => {
    if (timer.status !== 'running') return
    const check = () => {
      const at = Date.now()
      setNow(at)
      const result = p.tick(timer, durations, at)
      if (!result.completed) return
      setState({ timer: result.timer, durations })
      beep()
      if (result.completed.phase === 'work') workDone.current(result.completed)
      notify(result.completed.goal || '⏱')
    }
    const id = setInterval(check, 500)
    document.addEventListener('visibilitychange', check)
    check()
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', check) }
  }, [timer, durations])

  const leftMs = timer.status === 'running' ? Math.max(timer.endsAt! - now, 0) : timer.leftMs

  return {
    timer,
    durations,
    leftMs,
    setDurations: (next: p.Durations) => {
      const d = p.sanitize(next)
      setState((s) => ({
        durations: d,
        timer: s.timer.status === 'idle' ? p.idle(d, s.timer.phase, s.timer.done, s.timer.goal) : s.timer,
      }))
    },
    start: (goal: string) => {
      unlock()
      askToNotify()
      update((t, d) => p.start(t, d, Date.now(), goal.trim()))
    },
    pause: () => update((t) => p.pause(t, Date.now())),
    resume: () => update((t) => p.resume(t, Date.now())),
    cancel: () => update(p.cancel),
  }
}

export type Pomodoro = ReturnType<typeof usePomodoro>
