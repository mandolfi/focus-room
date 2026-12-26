import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 25, 15, 59) })
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
})
afterEach(() => vi.useRealTimers())

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (min: number) => act(() => { vi.advanceTimersByTime(min * 60_000) })
const add = (time: string, label: string) => {
  fireEvent.change(screen.getByLabelText('Ora'), { target: { value: time } })
  fireEvent.change(screen.getByLabelText('Promemoria'), { target: { value: label } })
  click('Aggiungi')
}
const ringing = () => screen.queryByRole('alertdialog')

it('suona all’ora scelta, anche a pomodoro avviato, e si chiude con Fatto', () => {
  render(<App />)
  click('Sveglie')
  add('16:00', 'chiamare Anna')
  click('Avvia')
  expect(ringing()).toBeNull()
  wait(1)
  expect(ringing()!.textContent).toContain('chiamare Anna')
  expect(ringing()!.textContent).toContain('16:00')
  expect(ringing()!.closest('.zen-hidden')).toBeNull()
  click('Fatto')
  expect(ringing()).toBeNull()
  expect(screen.queryByText('chiamare Anna')).toBeNull()
})
it('rimandata di 5 minuti risuona', () => {
  render(<App />)
  click('Sveglie')
  add('16:00', 'chiamare Anna')
  wait(1)
  click('Tra 5 minuti')
  expect(ringing()).toBeNull()
  wait(5)
  expect(ringing()).toBeTruthy()
})
it('scaduta a pagina chiusa: si vede alla riapertura', () => {
  const first = render(<App />)
  click('Sveglie')
  add('16:00', 'chiamare Anna')
  first.unmount()
  vi.setSystemTime(new Date(2026, 11, 25, 18, 0))
  render(<App />)
  expect(ringing()!.textContent).toContain('chiamare Anna')
})
it('senza ora non si aggiunge; si può eliminare', () => {
  render(<App />)
  click('Sveglie')
  add('', 'niente')
  expect(screen.queryByText('niente')).toBeNull()
  add('17:00', 'spesa')
  click('Elimina')
  expect(screen.queryByText('spesa')).toBeNull()
})
