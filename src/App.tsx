import { useCallback, useEffect, useState } from 'react'
import { Widget } from './components/Widget'
import { isAlarms } from './domain/alarms'
import { isMix, type Mix } from './domain/audio'
import { DEFAULT_LAYOUT, isLayout, type Box, type Layout, type WidgetId } from './domain/layout'
import { isEmpty, isNotes, MAX_NOTES, newNote, type Note } from './domain/notes'
import { goalFrom } from './domain/bridge'
import { addSession, isSessions, stats, unlocked } from './domain/progress'
import { prizeKind } from './domain/prizes'
import { ROOMS } from './domain/rooms'
import { clock } from './domain/clock'
import { load, onSaveError, save, watch } from './domain/storage'
import { isThoughts } from './domain/thoughts'
import { useMixer } from './hooks/useMixer'
import { usePomodoro } from './hooks/usePomodoro'
import { detectLang, t, type Lang } from './i18n/t'
import { Capture, Parking } from './widgets/Parking'
import { Alarms, Ringing } from './widgets/Alarms'
import { Diary } from './widgets/Diary'
import { Exercises } from './widgets/Exercises'
import { Meditation } from './widgets/Meditation'
import { Shelf } from './widgets/Shelf'
import { Menu } from './components/Menu'
import { Apps } from './widgets/Apps'
import { Clock } from './widgets/Clock'
import { Converter } from './widgets/Converter'
import { Countdown } from './widgets/Countdown'
import { Quote } from './widgets/Quote'
import { Review } from './widgets/Review'
import { Three } from './widgets/Three'
import { emptyReviews, emptyThree, isReviews, isThree, restartNote, written } from './domain/daily'
import { dayKey, timeKey } from './domain/dates'
import { useNow } from './hooks/useNow'
import { useStored } from './hooks/useStored'
import { Calculator } from './widgets/Calculator'
import { Sketch } from './widgets/Sketch'
import { Mixer } from './widgets/Mixer'
import { Radio } from './widgets/Radio'
import { YouTube } from './widgets/YouTube'
import { Timer } from './widgets/Timer'

const isString = (v: unknown): v is string => typeof v === 'string'
const isLang = (v: unknown): v is Lang => v === 'it' || v === 'en'
const WIDGETS: WidgetId[] = ['timer', 'three', 'review', 'quote', 'clock', 'countdown', 'converter', 'apps', 'mixer', 'parking', 'calculator', 'alarms', 'diary', 'youtube', 'radio']

export default function App() {
  const [lang, setLang] = useState<Lang>(() => load('lang', detectLang(navigator.language), isLang))
  const [roomId, setRoomId] = useState(() => load('room', ROOMS[0].id, isString))
  const room = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0]
  const [mix, setMix] = useState<Mix>(() => load('mix', room.mix, isMix))
  const [incoming] = useState(() => goalFrom(location.search))
  // Il goal non ancora avviato: si conserva, così quello arrivato da Agendo non va perso.
  const [goal, setGoal] = useState(() => incoming || load('goal', '', isString))
  const [layout, setLayout] = useState<Layout>(() => {
    const saved = { ...DEFAULT_LAYOUT, ...load('layout', {}, isLayout) }
    return incoming ? { ...saved, timer: { ...saved.timer, open: true } } : saved
  })
  const [alarms, setAlarms] = useState(() => load('alarms', [], isAlarms))
  const [notes, setNotes] = useState(() => load('notes', [], isNotes))
  const [thoughts, setThoughts] = useState(() => load('parking', [], isThoughts))
  const [canSave, setCanSave] = useState(() => save('probe', 1))
  // Prima degli effetti che salvano, così nessun errore va perso.
  useEffect(() => onSaveError(() => setCanSave(false)), [])
  const [log, setLog] = useState(() => load('sessions', [], isSessions))
  const [reward, setReward] = useState('')
  const [meditating, setMeditating] = useState(false)
  const closeMeditation = useCallback(() => setMeditating(false), [])
  const [skippedBreak, setSkippedBreak] = useState(false)
  const pomodoro = usePomodoro(({ at, minutes, goal }) => {
    const next = addSession(log, { at, minutes, goal })
    if (next === log) return
    setLog(next)
    const before = unlocked(stats(log, at).xp)
    const after = unlocked(stats(next, at).xp)
    setReward(`+${minutes} XP` + (after > before ? ` · ${t(lang, 'newPrize')} ${t(lang, prizeKind(after - 1))}` : ''))
  })
  const mixer = useMixer(mix, setMix)
  const now = useNow()
  const today = dayKey(now)
  const [three, setThree] = useStored('three', emptyThree, isThree)
  const [reviews, setReviews] = useStored('reviews', emptyReviews, isReviews)
  const [reviewTime, setReviewTime] = useStored('reviewTime', '18:00', isString)
  const [prompted, setPrompted] = useStored('reviewPrompted', '', isString)
  // All'ora scelta la review si apre da sola, una volta al giorno, se non è già scritta.
  if (reviewTime && timeKey(now) >= reviewTime && prompted !== today) {
    setPrompted(today)
    if (!written(reviews.days[today])) setLayout((l) => ({ ...l, review: { ...l.review, open: true } }))
  }

  const { phase, status } = pomodoro.timer
  const working = phase === 'work' && status === 'running'
  const active = status !== 'idle'
  const time = clock(pomodoro.leftMs)
  useEffect(() => { document.title = active ? `${time} · Focus Room` : 'Focus Room' }, [active, time])

  // All'inizio di una pausa le distrazioni parcheggiate tornano in vista.
  const [seenPhase, setSeenPhase] = useState<typeof phase>('work')
  if (phase !== seenPhase) {
    setSeenPhase(phase)
    setSkippedBreak(false)
    if (phase !== 'work') setLayout((l) => ({ ...l, timer: { ...l.timer, open: true }, parking: { ...l.parking, open: true } }))
  }

  // Letto il `?goal=`, lo toglie dall'indirizzo (una ricarica non lo riapplica) e porta lì il timer.
  useEffect(() => {
    const url = new URL(location.href)
    if (!url.searchParams.has('goal')) return
    url.searchParams.delete('goal')
    history.replaceState(history.state, '', url)
    const timer = document.getElementById('widget-timer')
    if (incoming) (timer?.querySelector<HTMLElement>('#goal') ?? timer?.querySelector<HTMLElement>('.widget-bar'))?.focus()
  }, [incoming])

  useEffect(() => {
    const stop = [
      watch('goal', isString, setGoal),
      watch('lang', isLang, setLang),
      watch('room', isString, setRoomId),
      watch('mix', isMix, setMix),
      watch('layout', isLayout, (l) => setLayout({ ...DEFAULT_LAYOUT, ...l })),
      watch('notes', isNotes, setNotes),
      watch('alarms', isAlarms, setAlarms),
      watch('sessions', isSessions, setLog),
      watch('parking', isThoughts, setThoughts),
    ]
    return () => stop.forEach((off) => off())
  }, [])
  useEffect(() => { save('lang', lang); document.documentElement.lang = lang }, [lang])
  useEffect(() => { save('room', roomId) }, [roomId])
  useEffect(() => { save('goal', goal) }, [goal])
  useEffect(() => { save('mix', mix) }, [mix])
  useEffect(() => { save('layout', layout) }, [layout])
  useEffect(() => { save('parking', thoughts) }, [thoughts])
  useEffect(() => { save('notes', notes) }, [notes])
  useEffect(() => { save('alarms', alarms) }, [alarms])
  useEffect(() => { save('sessions', log) }, [log])
  useEffect(() => {
    if (!reward) return
    const id = setTimeout(() => setReward(''), 8000)
    return () => clearTimeout(id)
  }, [reward])
  const setBox = (id: WidgetId, box: Partial<Box>) => setLayout((l) => ({ ...l, [id]: { ...l[id], ...box } }))
  const editNote = (id: string, patch: Partial<Note>) => setNotes((list) => list.map((n) => (n.id === id ? { ...n, ...patch } : n)))
  const removeNote = (note: Note) => {
    if (isEmpty(note) || window.confirm(t(lang, 'deleteNote'))) setNotes((list) => list.filter((n) => n.id !== note.id))
  }
  const content = {
    three: <Three lang={lang} now={now} data={three} restart={restartNote(reviews, today)} onChange={setThree}
      onFocus={(text) => { setGoal(text); setLayout((l) => ({ ...l, timer: { ...l.timer, open: true } })) }} />,
    review: <Review lang={lang} now={now} data={reviews} time={reviewTime} onTime={setReviewTime} onChange={setReviews} />,
    quote: <Quote lang={lang} />,
    clock: <Clock lang={lang} />,
    countdown: <Countdown lang={lang} />,
    converter: <Converter lang={lang} />,
    apps: <Apps lang={lang} />,
    diary: <Diary lang={lang} log={log} />,
    youtube: <YouTube lang={lang} />,
    radio: <Radio lang={lang} />,
    calculator: <Calculator />,
    alarms: <Alarms lang={lang} alarms={alarms} onChange={setAlarms} />,
    timer: <Timer lang={lang} pomodoro={pomodoro} draft={[goal, setGoal]} />,
    mixer: <Mixer lang={lang} mix={mix} mixer={mixer} />,
    parking: <Parking lang={lang} items={thoughts} onChange={setThoughts} />,
  }

  return (
    <main className="room" style={{ backgroundImage: `url(${room.background})` }}>
      <nav className="bar">
        <div className="group" aria-label={t(lang, 'rooms')}>
          {ROOMS.map((r) => (
            <button key={r.id} type="button" aria-pressed={r.id === room.id} onClick={() => { setRoomId(r.id); setMix(r.mix) }}>
              {t(lang, r.nameKey)}
            </button>
          ))}
        </div>
        <div className="group">
          <Menu label="Widget">
          {WIDGETS.map((id) => (
            <button key={id} type="button" aria-pressed={layout[id].open} onClick={() => setBox(id, { open: !layout[id].open })}>
              {t(lang, id)}
            </button>
          ))}
          {(['text', 'draw'] as const).map((kind) => (
            <button key={kind} type="button" disabled={notes.length >= MAX_NOTES} onClick={() => setNotes((list) => [...list, newNote(kind, list.length)])}>
              {t(lang, kind === 'text' ? 'addNote' : 'addDrawing')}
            </button>
          ))}
          </Menu>
          <button type="button" onClick={() => setMeditating(true)}>{t(lang, 'meditate')}</button>
          <button type="button" onClick={() => setLang(lang === 'it' ? 'en' : 'it')}>{lang === 'it' ? 'EN' : 'IT'}</button>
          <a href="/legal">{t(lang, 'legal')}</a>
        </div>
      </nav>

      {!canSave && <p role="alert" className="alert">{t(lang, 'storageError')}</p>}

      {/* Contesto proprio: l'ordine dei widget non supera barra e avvisi. */}
      <div className="stack">
      {WIDGETS.filter((id) => layout[id].open || (id === 'timer' && active)).map((id) => (
        <Widget key={id} id={id} title={t(lang, id)} closeLabel={t(lang, 'close')} moveLabel={t(lang, 'moveWithArrows')} box={layout[id]}
          onMove={(x, y) => setBox(id, { x, y })} onClose={id === 'timer' && active ? undefined : () => setBox(id, { open: false })}>
          {content[id]}
        </Widget>
      ))}

      {notes.map((note) => (
        <Widget key={note.id} id={note.id} title={t(lang, 'note')} closeLabel={t(lang, 'close')} moveLabel={t(lang, 'moveWithArrows')} box={{ x: note.x, y: note.y, open: true }}
          className="note" onMove={(x, y) => editNote(note.id, { x, y })} onClose={() => removeNote(note)}>
          {note.kind === 'text' ? (
            <textarea value={note.text} maxLength={500} aria-label={t(lang, 'note')} placeholder={t(lang, 'notePlaceholder')}
              onChange={(e) => editNote(note.id, { text: e.target.value })} />
          ) : (
            <Sketch lang={lang} strokes={note.strokes} onChange={(strokes) => editNote(note.id, { strokes })} />
          )}
        </Widget>
      ))}
      </div>

      <Shelf lang={lang} count={unlocked(stats(log, 0).xp)} still={working} />
      {phase !== 'work' && !skippedBreak && <Exercises lang={lang} onSkip={() => setSkippedBreak(true)} />}
      <p role="status" className="reward">{reward}</p>
      {meditating && <Meditation lang={lang} onClose={closeMeditation} />}

      <Ringing lang={lang} alarms={alarms} onChange={setAlarms} />

      <div className="dock">
        <Capture lang={lang} onAdd={(text) => setThoughts((list) => [...list, { id: crypto.randomUUID(), text, done: false }])} />
      </div>
    </main>
  )
}
