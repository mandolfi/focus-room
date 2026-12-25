import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Timer } from './Timer'
import { usePomodoro } from '../hooks/usePomodoro'

function Harness() {
  return <Timer lang="it" pomodoro={usePomodoro()} />
}
beforeEach(() => vi.useFakeTimers({ now: 0 }))
afterEach(() => vi.useRealTimers())

const startWith = (goal: string) => {
  fireEvent.change(screen.getByPlaceholderText('Su cosa ti concentri?'), { target: { value: goal } })
  fireEvent.click(screen.getByRole('button', { name: 'Avvia' }))
}
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

it('mostra goal e conto alla rovescia, e sopravvive a una ricarica', () => {
  const first = render(<Harness />)
  startWith('Scrivere il capitolo')
  expect(screen.getByText('25:00')).toBeTruthy()
  wait(60_000)
  expect(screen.getByText('24:00')).toBeTruthy()
  first.unmount()
  render(<Harness />)
  expect(screen.getByText('24:00')).toBeTruthy()
  expect(screen.getByText('Scrivere il capitolo')).toBeTruthy()
  expect(document.title).toContain('24:00')
})
it('il goal è facoltativo; a fine fase propone la pausa', () => {
  render(<Harness />)
  startWith('')
  wait(25 * 60_000)
  expect(screen.getByRole('button', { name: 'Inizia la pausa' })).toBeTruthy()
  expect(screen.getByText('05:00')).toBeTruthy()
})
it('cambiare la durata aggiorna il timer fermo', () => {
  render(<Harness />)
  fireEvent.change(screen.getByLabelText('Lavoro'), { target: { value: '50' } })
  expect(screen.getByText('50:00')).toBeTruthy()
})
