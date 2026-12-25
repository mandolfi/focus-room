import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT'))
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const widget = (id: string) => document.getElementById(`widget-${id}`)

it('una durata si può cancellare e riscrivere', () => {
  render(<App />)
  const field = screen.getByLabelText('Lavoro') as HTMLInputElement
  fireEvent.change(field, { target: { value: '' } })
  expect(field.value).toBe('')
  fireEvent.change(field, { target: { value: '50' } })
  expect(screen.getByText('50:00')).toBeTruthy()
  fireEvent.change(field, { target: { value: '' } })
  fireEvent.blur(field)
  expect(field.value).toBe('50')
})
it('un canale fallito riprova al Suona successivo', async () => {
  const made: HTMLAudioElement[] = []
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLAudioElement) {
    made.push(this)
    return Promise.resolve()
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  render(<App />)
  click('Suona')
  act(() => { made[0].dispatchEvent(new Event('error')) })
  expect(screen.getByText('non disponibile')).toBeTruthy()
  click('Ferma')
  click('Suona')
  expect(screen.queryByText('non disponibile')).toBeNull()
  expect(made.filter((a) => a.getAttribute('src') === made[0].getAttribute('src'))[1]).not.toBe(made[0])
})
it('memoria piena dopo l’avvio: avvisa', () => {
  render(<App />)
  expect(screen.queryByRole('alert')).toBeNull()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  click('Spiaggia')
  expect(screen.getByRole('alert')).toBeTruthy()
})
it('il timer attivo non si può chiudere e il titolo segue il tempo', () => {
  render(<App />)
  click('Avvia')
  expect(widget('timer')!.querySelector('button[aria-label="Chiudi"]')).toBeNull()
  click('Mostra tutto')
  click('Pomodoro')
  expect(widget('timer')).toBeTruthy()
  expect(document.title).toContain('25:00')
})
it('timer chiuso da fermo: il titolo torna pulito', () => {
  render(<App />)
  fireEvent.click(widget('timer')!.querySelector('button[aria-label="Chiudi"]')!)
  expect(widget('timer')).toBeNull()
  expect(document.title).toBe('Focus Room')
})
it('quello che scrive un’altra scheda viene ripreso, non sovrascritto', () => {
  render(<App />)
  const value = JSON.stringify([{ id: '1', text: 'dall’altra scheda', done: false }])
  localStorage.setItem('focusroom.parking', value)
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: 'focusroom.parking', newValue: value })) })
  expect(screen.getByText('dall’altra scheda')).toBeTruthy()
})
