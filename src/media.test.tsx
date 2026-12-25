import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { loudness } from './domain/audio'
import { Legal } from './pages/Legal'

class FakeAudio extends EventTarget {
  static all: FakeAudio[] = []
  volume = 1
  paused = true
  src: string
  constructor(src: string) { super(); this.src = src; FakeAudio.all.push(this) }
  play() { this.paused = false; return Promise.resolve() }
  pause() { this.paused = true }
  load() {}
  removeAttribute() { this.src = '' }
}

beforeEach(() => {
  FakeAudio.all = []
  vi.stubGlobal('Audio', FakeAudio)
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const frame = () => document.querySelector('iframe')
const widget = (id: string) => document.getElementById(`widget-${id}`)!
const SRC = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
const STREAM = 'https://radio.example/live'

const loadVideo = (link = 'https://youtu.be/dQw4w9WgXcQ') => { type('Link di un video o di una playlist', link); click('Carica') }
const startRadio = () => { type('Indirizzo dello stream (https)', STREAM); click('Suona') }
/** La radio ha il suo pulsante; quello del mixer ha lo stesso nome. */
const openOnly = (name: string) => { click('Audio'); click(name) }

it('YouTube: niente viene caricato prima dell’invio', () => {
  render(<App />)
  click('YouTube')
  type('Link di un video o di una playlist', 'https://youtu.be/dQw4w9WgXcQ')
  expect(frame()).toBeNull()
  click('Carica')
  expect(frame()!.getAttribute('src')).toBe(SRC)
})
it('YouTube: un link non valido viene rifiutato con un messaggio', () => {
  render(<App />)
  click('YouTube')
  loadVideo('https://evil.example/watch?v=dQw4w9WgXcQ')
  expect(frame()).toBeNull()
  expect(screen.getByRole('alert').textContent).toContain('non riconosciuto')
})
it('YouTube: dopo una ricarica il link resta, il player no', () => {
  const first = render(<App />)
  click('YouTube')
  loadVideo()
  first.unmount()
  render(<App />)
  expect((screen.getByLabelText('Link di un video o di una playlist') as HTMLInputElement).value).toBe('https://youtu.be/dQw4w9WgXcQ')
  expect(frame()).toBeNull()
  click('Carica')
  expect(frame()!.getAttribute('src')).toBe(SRC)
})
it('YouTube: chiudere il widget toglie il player', () => {
  render(<App />)
  click('YouTube')
  loadVideo()
  fireEvent.click(widget('youtube').querySelector('[aria-label="Chiudi"]')!)
  expect(frame()).toBeNull()
})
it('in zen video e radio restano montati e continuano', () => {
  render(<App />)
  openOnly('Radio')
  click('YouTube')
  loadVideo()
  startRadio()
  const player = frame()
  click('Avvia')
  expect(widget('youtube').className).toContain('zen-hidden')
  expect(widget('radio').className).toContain('zen-hidden')
  expect(frame()).toBe(player)
  expect(FakeAudio.all[0].paused).toBe(false)
})
it('Radio: suona solo su richiesta, con il volume attenuato, e si ferma', () => {
  render(<App />)
  openOnly('Radio')
  type('Indirizzo dello stream (https)', STREAM)
  expect(FakeAudio.all).toHaveLength(0)
  click('Suona')
  const audio = FakeAudio.all[0]
  expect(audio.src).toBe(STREAM)
  expect(audio.volume).toBeCloseTo(loudness(0.5))
  type('Volume', '1')
  expect(audio.volume).toBeCloseTo(loudness(1))
  click('Ferma')
  expect(audio.paused).toBe(true)
  expect(audio.src).toBe('')
})
it('Radio: rifiuta un indirizzo non https', () => {
  render(<App />)
  openOnly('Radio')
  type('Indirizzo dello stream (https)', 'http://radio.example/live')
  click('Suona')
  expect(FakeAudio.all).toHaveLength(0)
  expect(screen.getByRole('alert').textContent).toContain('https')
})
it('Radio: se lo stream non si carica lo dice', () => {
  render(<App />)
  openOnly('Radio')
  startRadio()
  act(() => { FakeAudio.all[0].dispatchEvent(new Event('error')) })
  expect(screen.getByRole('alert').textContent).toContain('Non riesco')
  expect(screen.getByRole('button', { name: 'Suona' })).toBeTruthy()
})
it('Radio: chiudere il widget ferma il suono', () => {
  render(<App />)
  openOnly('Radio')
  startRadio()
  fireEvent.click(widget('radio').querySelector('[aria-label="Chiudi"]')!)
  expect(FakeAudio.all[0].paused).toBe(true)
})
it('Radio: ricorda indirizzo e volume senza collegarsi da sola', () => {
  const first = render(<App />)
  openOnly('Radio')
  startRadio()
  type('Volume', '0.8')
  first.unmount()
  FakeAudio.all = []
  render(<App />)
  expect((screen.getByLabelText('Indirizzo dello stream (https)') as HTMLInputElement).value).toBe(STREAM)
  expect((screen.getByLabelText('Volume') as HTMLInputElement).value).toBe('0.8')
  expect(FakeAudio.all).toHaveLength(0)
})
it.each([['it-IT', 'indirizzo IP'], ['en-GB', 'IP address']])('la privacy (%s) parla di YouTube e radio', (language, ip) => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language)
  render(<Legal />)
  const text = document.querySelector('.legal')!.textContent!
  expect(text).toContain('youtube-nocookie.com')
  expect(text).toContain('radio')
  expect(text).toContain(ip)
  expect(document.querySelector('a[href="https://policies.google.com/privacy"]')).not.toBeNull()
})
