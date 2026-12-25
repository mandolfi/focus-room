import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 25, 10, 0) })
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
})
afterEach(() => vi.useRealTimers())

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
const work = () => { click('Avvia'); wait(25 * 60_000) }
const shelf = () => document.querySelectorAll('.shelf .prize')

it('una sessione completata dà XP, un premio e finisce nel diario', () => {
  const first = render(<App />)
  expect(shelf()).toHaveLength(0)
  work()
  expect(screen.getByRole('status').textContent).toContain('+25 XP')
  expect(shelf()).toHaveLength(1)
  first.unmount()
  render(<App />)
  expect(shelf()).toHaveLength(1)
  click('Diario')
  expect(document.querySelector('.diary')!.textContent).toContain('25 XP')
})
it('una sessione annullata non dà nulla', () => {
  render(<App />)
  click('Avvia')
  wait(20 * 60_000)
  click('Annulla')
  wait(10 * 60_000)
  expect(shelf()).toHaveLength(0)
})
it('in pausa propone un esercizio, che si cambia e si salta', () => {
  render(<App />)
  expect(document.querySelector('.exercise')).toBeNull()
  work()
  const title = () => document.querySelector('.exercise h2')!.textContent
  const firstTitle = title()
  click('Un altro')
  expect(title()).not.toBe(firstTitle)
  click('Salta')
  expect(document.querySelector('.exercise')).toBeNull()
})
it('la meditazione mostra respiro e mantra, finisce da sola e si ricorda il mantra', () => {
  render(<App />)
  click('Medita')
  fireEvent.change(screen.getByLabelText('Il tuo mantra'), { target: { value: 'una cosa alla volta' } })
  click('1 minuto')
  const dialog = () => screen.queryByRole('dialog')
  expect(dialog()!.textContent).toContain('Inspira')
  wait(4_000)
  expect(dialog()!.textContent).toContain('Espira')
  wait(26_000)
  expect(dialog()!.textContent).toContain('una cosa alla volta')
  wait(30_000)
  expect(dialog()).toBeNull()
  click('Medita')
  expect((screen.getByLabelText('Il tuo mantra') as HTMLInputElement).value).toBe('una cosa alla volta')
})
it('la meditazione si salta con Esc', () => {
  render(<App />)
  click('Medita')
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
})
it('il premio tiene conto di ciò che è successo a timer avviato', () => {
  render(<App />)
  click('Avvia')
  const value = JSON.stringify([{ at: 1, minutes: 80, goal: '' }])
  localStorage.setItem('focusroom.sessions', value)
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: 'focusroom.sessions', newValue: value })) })
  wait(25 * 60_000)
  click('Diario')
  expect(document.querySelector('.diary')!.textContent).toContain('105 XP')
})
