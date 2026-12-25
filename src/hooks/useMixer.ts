import { useEffect, useRef, useState } from 'react'
import { CHANNELS, loudness, type ChannelId, type Mix } from '../domain/audio'

export function useMixer(mix: Mix, onChange: (mix: Mix) => void) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState<ChannelId[]>([])
  const players = useRef(new Map<ChannelId, HTMLAudioElement>())

  useEffect(() => {
    const fail = (id: ChannelId) => {
      players.current.delete(id) // il prossimo Suona riparte da un elemento nuovo
      setFailed((f) => (f.includes(id) ? f : [...f, id]))
    }
    for (const id of CHANNELS) {
      const volume = mix[id] ?? 0
      let audio = players.current.get(id)
      if (!playing || volume === 0) { audio?.pause(); continue }
      const fresh = !audio
      if (!audio) {
        audio = new Audio(`/audio/${id}.mp3`)
        audio.loop = true
        audio.addEventListener('error', () => fail(id))
        players.current.set(id, audio)
      }
      audio.volume = loudness(volume)
      if (fresh || audio.paused) audio.play()?.catch((e: Error) => { if (e.name === 'NotSupportedError') fail(id) })
    }
  }, [mix, playing])

  useEffect(() => {
    const all = players.current
    return () => all.forEach((a) => a.pause())
  }, [])

  return {
    playing,
    failed,
    play: () => { setFailed([]); setPlaying(true) },
    stop: () => setPlaying(false),
    setVolume: (id: ChannelId, v: number) => onChange({ ...mix, [id]: v }),
  }
}

export type MixerState = ReturnType<typeof useMixer>
