import { useEffect, useState } from 'react'
import { Widget } from './components/Widget'
import { isMix, type Mix } from './domain/audio'
import { DEFAULT_LAYOUT, isLayout, type Box, type Layout, type WidgetId } from './domain/layout'
import { ROOMS } from './domain/rooms'
import { clock } from './domain/clock'
import { load, onSaveError, save, watch } from './domain/storage'
import { isThoughts } from './domain/thoughts'
import { useMixer } from './hooks/useMixer'
import { usePomodoro } from './hooks/usePomodoro'
import { detectLang, t, type Lang } from './i18n/t'
import { Capture, Parking } from './widgets/Parking'
import { Mixer } from './widgets/Mixer'
import { Timer } from './widgets/Timer'

const isString = (v: unknown): v is string => typeof v === 'string'
const isLang = (v: unknown): v is Lang => v === 'it' || v === 'en'
const WIDGETS: WidgetId[] = ['timer', 'mixer', 'parking']

export default function App() {
  const [lang, setLang] = useState<Lang>(() => load('lang', detectLang(navigator.language), isLang))
  const [roomId, setRoomId] = useState(() => load('room', ROOMS[0].id, isString))
  const room = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0]
  const [mix, setMix] = useState<Mix>(() => load('mix', room.mix, isMix))
  const [layout, setLayout] = useState<Layout>(() => load('layout', DEFAULT_LAYOUT, isLayout))
  const [thoughts, setThoughts] = useState(() => load('parking', [], isThoughts))
  const [canSave, setCanSave] = useState(() => save('probe', 1))
  // Prima degli effetti che salvano, così nessun errore va perso.
  useEffect(() => onSaveError(() => setCanSave(false)), [])
  const [showAll, setShowAll] = useState(false)
  const pomodoro = usePomodoro()
  const mixer = useMixer(mix, setMix)

  const { phase, status } = pomodoro.timer
  const working = phase === 'work' && status === 'running'
  const zen = working && !showAll
  if (!working && showAll) setShowAll(false)
  const active = status !== 'idle'
  const time = clock(pomodoro.leftMs)
  useEffect(() => { document.title = active ? `${time} · Focus Room` : 'Focus Room' }, [active, time])

  // All'inizio di una pausa le distrazioni parcheggiate tornano in vista.
  const [seenPhase, setSeenPhase] = useState<typeof phase>('work')
  if (phase !== seenPhase) {
    setSeenPhase(phase)
    if (phase !== 'work') setLayout((l) => ({ ...l, timer: { ...l.timer, open: true }, parking: { ...l.parking, open: true } }))
  }

  useEffect(() => {
    const stop = [
      watch('lang', isLang, setLang),
      watch('room', isString, setRoomId),
      watch('mix', isMix, setMix),
      watch('layout', isLayout, setLayout),
      watch('parking', isThoughts, setThoughts),
    ]
    return () => stop.forEach((off) => off())
  }, [])
  useEffect(() => { save('lang', lang); document.documentElement.lang = lang }, [lang])
  useEffect(() => { save('room', roomId) }, [roomId])
  useEffect(() => { save('mix', mix) }, [mix])
  useEffect(() => { save('layout', layout) }, [layout])
  useEffect(() => { save('parking', thoughts) }, [thoughts])
  const setBox = (id: WidgetId, box: Partial<Box>) => setLayout((l) => ({ ...l, [id]: { ...l[id], ...box } }))
  const content = {
    timer: <Timer lang={lang} pomodoro={pomodoro} />,
    mixer: <Mixer lang={lang} mix={mix} mixer={mixer} />,
    parking: <Parking lang={lang} items={thoughts} onChange={setThoughts} />,
  }

  return (
    <main className={`room ${zen ? 'zen' : ''}`} style={{ backgroundImage: `url(${room.background})` }}>
      <nav className={`bar ${zen ? 'zen-hidden' : ''}`}>
        <div className="group" aria-label={t(lang, 'rooms')}>
          {ROOMS.map((r) => (
            <button key={r.id} type="button" aria-pressed={r.id === room.id} onClick={() => { setRoomId(r.id); setMix(r.mix) }}>
              {t(lang, r.nameKey)}
            </button>
          ))}
        </div>
        <div className="group">
          {WIDGETS.map((id) => (
            <button key={id} type="button" aria-pressed={layout[id].open} onClick={() => setBox(id, { open: !layout[id].open })}>
              {t(lang, id)}
            </button>
          ))}
          <button type="button" onClick={() => setLang(lang === 'it' ? 'en' : 'it')}>{lang === 'it' ? 'EN' : 'IT'}</button>
          <a href="/legal">{t(lang, 'legal')}</a>
        </div>
      </nav>

      {!canSave && <p role="alert" className="alert">{t(lang, 'storageError')}</p>}

      {WIDGETS.filter((id) => layout[id].open || (id === 'timer' && active)).map((id) => (
        <Widget key={id} id={id} title={t(lang, id)} closeLabel={t(lang, 'close')} box={layout[id]}
          className={zen && id !== 'timer' ? 'zen-hidden' : ''}
          onMove={(x, y) => setBox(id, { x, y })} onClose={id === 'timer' && active ? undefined : () => setBox(id, { open: false })}>
          {content[id]}
        </Widget>
      ))}

      <div className="dock">
        <Capture lang={lang} onAdd={(text) => setThoughts((list) => [...list, { id: crypto.randomUUID(), text, done: false }])} />
        {working && !showAll && <button type="button" onClick={() => setShowAll(true)}>{t(lang, 'showAll')}</button>}
      </div>
    </main>
  )
}
