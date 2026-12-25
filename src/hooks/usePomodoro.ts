import { useCallback, useEffect, useState } from 'react'
import * as p from '../domain/pomodoro'
import { load, save, watch } from '../domain/storage'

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

function beep() {
  try {
    const ctx = new AudioContext()
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
    const osc = ctx.createOscillator()
    osc.frequency.value = 660
    osc.connect(gain).connect(ctx.destination)
    osc.onended = () => void ctx.close()
    osc.start()
    osc.stop(ctx.currentTime + 1.2)
  } catch { /* browser senza Web Audio: resta l'avviso a schermo */ }
}

export function usePomodoro() {
  const [state, setState] = useState(initial)
  const [now, setNow] = useState(() => Date.now())
  const { timer, durations } = state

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
      if (globalThis.Notification?.permission === 'granted') {
        try { new Notification('Focus Room', { body: result.completed.goal || '⏱' }) } catch { /* non supportata */ }
      }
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
      if (globalThis.Notification?.permission === 'default') void Notification.requestPermission()
      update((t, d) => p.start(t, d, Date.now(), goal.trim()))
    },
    pause: () => update((t) => p.pause(t, Date.now())),
    resume: () => update((t) => p.resume(t, Date.now())),
    cancel: () => update(p.cancel),
  }
}

export type Pomodoro = ReturnType<typeof usePomodoro>
