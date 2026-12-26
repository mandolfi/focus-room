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
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify(STATIONS)))))
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const frame = () => document.querySelector('iframe')
const widget = (id: string) => document.getElementById(`widget-${id}`)!
const SRC = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
const STREAM = 'https://radio.example/live'
const station = (name: string, extra = {}) => ({ name, url_resolved: `https://radio.example/${encodeURIComponent(name)}`, codec: 'MP3', hls: 0, ...extra })
const STATIONS = [station('Uno'), station('uno '), station('Non sicura', { url_resolved: 'http://x.example' }), station('A pezzi', { hls: 1 }),
  station('Due'), station('Tre'), station('Quattro'), station('Cinque'), station('Sei')]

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
  expect(frame()!.getAttribute('src')).toBe(`${SRC}?enablejsapi=1&autoplay=1`)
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
  expect(frame()!.getAttribute('src')).toBe(`${SRC}?enablejsapi=1&autoplay=1`)
})
it('YouTube: chiudere il widget toglie il player', () => {
  render(<App />)
  click('YouTube')
  loadVideo()
  fireEvent.click(widget('youtube').querySelector('[aria-label="Chiudi"]')!)
  expect(frame()).toBeNull()
})
it('mentre il pomodoro gira video e radio restano visibili e continuano', () => {
  render(<App />)
  openOnly('Radio')
  click('YouTube')
  loadVideo()
  startRadio()
  const player = frame()
  click('Avvia')
  expect(widget('youtube').className).not.toContain('zen-hidden')
  expect(widget('radio').className).not.toContain('zen-hidden')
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
it('Radio: propone cinque stazioni del paese in cui ci si trova, e con un clic suonano', async () => {
  render(<App />)
  openOnly('Radio')
  const first = await screen.findByRole('button', { name: 'Uno' })
  const names = [...widget('radio').querySelectorAll('.stations button')].map((b) => b.textContent)
  expect(names).toEqual(['Uno', 'Due', 'Tre', 'Quattro', 'Cinque'])
  expect(vi.mocked(fetch).mock.calls[0][0]).toContain('countrycode=IT')
  expect(FakeAudio.all).toHaveLength(0)
  fireEvent.click(first)
  expect(FakeAudio.all[0].src).toBe('https://radio.example/Uno')
  fireEvent.click(screen.getByRole('button', { name: 'Due' }))
  expect(FakeAudio.all[0].paused).toBe(true)
  expect(FakeAudio.all[1].src).toBe('https://radio.example/Due')
  fireEvent.change(screen.getByLabelText('Paese'), { target: { value: 'DE' } })
  await act(async () => {})
  expect(vi.mocked(fetch).mock.lastCall![0]).toContain('countrycode=DE')
})
it('Radio: se l’elenco non arriva, resta il campo per incollare un indirizzo', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
  render(<App />)
  openOnly('Radio')
  expect(await screen.findByText(/Elenco delle stazioni non disponibile/)).toBeTruthy()
  expect(screen.getByLabelText('Indirizzo dello stream (https)')).toBeTruthy()
})
it('YouTube: solo audio, con i comandi; il video si mostra su richiesta', () => {
  render(<App />)
  click('YouTube')
  loadVideo()
  const player = frame()!
  expect(player.classList.contains('shown')).toBe(false)
  const send = vi.spyOn(player.contentWindow!, 'postMessage')
  click('Pausa')
  expect(JSON.parse(send.mock.lastCall![0] as string).func).toBe('pauseVideo')
  click('Riproduci')
  expect(JSON.parse(send.mock.lastCall![0] as string).func).toBe('playVideo')
  expect(screen.queryByRole('button', { name: 'Brano successivo' })).toBeNull()
  click('Mostra il video')
  expect(player.classList.contains('shown')).toBe(true)
  expect(frame()).toBe(player)
})
it('YouTube: in una lista un video bloccato viene saltato e spiegato', () => {
  render(<App />)
  click('YouTube')
  loadVideo('https://www.youtube.com/watch?v=ItynGnsRVVo&list=PL3jnMULCjIQ0LoRhonsBcrbXN4HyRTucw')
  const player = frame()!
  const send = vi.spyOn(player.contentWindow!, 'postMessage')
  const say = (origin: string) => act(() => {
    window.dispatchEvent(new MessageEvent('message', { origin, source: player.contentWindow, data: JSON.stringify({ event: 'onError', info: 150 }) }))
  })
  say('https://evil.example')
  expect(screen.queryByRole('alert')).toBeNull()
  say('https://www.youtube-nocookie.com')
  expect(screen.getByRole('alert').textContent).toContain('privata')
  expect(JSON.parse(send.mock.lastCall![0] as string).func).toBe('nextVideo')
  expect(screen.getByRole('button', { name: 'Brano successivo' })).toBeTruthy()
})
