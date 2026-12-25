import { useEffect, useRef, useState } from 'react'
import { CHANNELS, loudness, tracks, type ChannelId, type Mix } from '../domain/audio'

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
        const files = tracks(id).map((name) => `/audio/${name}.mp3`)
        const player = new Audio(files[0])
        audio = player
        // Un brano solo gira su se stesso; più brani si alternano.
        player.loop = files.length === 1
        let current = 0
        player.addEventListener('ended', () => {
          current = (current + 1) % files.length
          player.src = files[current]
          player.play()?.catch(() => {})
        })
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
