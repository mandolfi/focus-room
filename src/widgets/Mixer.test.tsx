import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import type { Mix } from '../domain/audio'
import { useMixer } from '../hooks/useMixer'
import { Mixer } from './Mixer'

let played: string[]
let audios: HTMLAudioElement[]
beforeEach(() => {
  played = []
  audios = []
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLAudioElement) {
    played.push(this.getAttribute('src')!)
    audios.push(this)
    return Promise.resolve()
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})

const changes = vi.fn()
function Harness() {
  const [mix, setMix] = useState<Mix>({ piano: 0.6, rain: 0.5 })
  return <Mixer lang="it" mix={mix} mixer={useMixer(mix, (m) => { setMix(m); changes(m) })} />
}
const press = (name: string) => act(async () => { fireEvent.click(screen.getByRole('button', { name })) })

it('non suona finché non si preme, poi solo i canali con volume', async () => {
  render(<Harness />)
  expect(played).toEqual([])
  await press('Suona')
  expect(played.sort()).toEqual(['/audio/piano.mp3', '/audio/rain.mp3'])
})
it('finito un brano del piano parte il successivo, poi si ricomincia', async () => {
  render(<Harness />)
  await press('Suona')
  const piano = audios.find((a) => a.getAttribute('src') === '/audio/piano.mp3')!
  expect(piano.loop).toBe(false)
  const end = () => act(() => { piano.dispatchEvent(new Event('ended')) })
  end()
  expect(piano.getAttribute('src')).toBe('/audio/piano-2.mp3')
  for (let i = 0; i < 4; i++) end()
  expect(piano.getAttribute('src')).toBe('/audio/piano.mp3')
  expect(audios.find((a) => a.getAttribute('src') === '/audio/rain.mp3')?.loop ?? true).toBe(true)
})
it('il massimo è contenuto e la parte bassa della barra è graduale', async () => {
  render(<Harness />)
  await press('Suona')
  const piano = audios.find((a) => a.getAttribute('src') === '/audio/piano.mp3')!
  const set = (v: string) => fireEvent.change(screen.getByLabelText('Piano'), { target: { value: v } })
  set('1')
  expect(piano.volume).toBeCloseTo(0.25)
  set('0.5')
  expect(piano.volume).toBeCloseTo(0.0625)
})
it('un file che non carica si segnala e gli altri continuano', async () => {
  render(<Harness />)
  await press('Suona')
  act(() => { audios.find((a) => a.getAttribute('src') === '/audio/rain.mp3')!.dispatchEvent(new Event('error')) })
  expect(screen.getByText('non disponibile')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Ferma' })).toBeTruthy()
})
it('musiche e suoni sono in due gruppi', () => {
  render(<Harness />)
  const inside = (name: string) => [...screen.getByRole('group', { name }).querySelectorAll('input')].map((i) => i.id.slice(4))
  expect(inside('Musica')).toEqual(['piano', 'jazz', 'flute', 'koto'])
  expect(inside('Suoni')).toEqual(['beach', 'rain', 'wind', 'river', 'bar'])
})
it('cambiare volume comunica il nuovo mix', () => {
  render(<Harness />)
  fireEvent.change(screen.getByLabelText('Jazz'), { target: { value: '0.3' } })
  expect(changes).toHaveBeenLastCalledWith({ piano: 0.6, rain: 0.5, jazz: 0.3 })
})
