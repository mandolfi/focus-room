import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 25, 10, 0) })
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
})
afterEach(() => {
  vi.useRealTimers()
  history.replaceState(null, '', '/')
})

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
const open = (search: string) => {
  history.replaceState(null, '', `/${search}`)
  return render(<StrictMode><App /></StrictMode>)
}
const field = () => screen.getByLabelText('Una cosa sola') as HTMLInputElement
const shownGoal = () => document.querySelector('.timer .goal')?.textContent

it('?goal= precompila il goal senza avviare il timer e sparisce dall’indirizzo', () => {
  open('?goal=Scrivere%20il%20report&x=1#y')
  expect(field().value).toBe('Scrivere il report')
  expect(screen.getByRole('timer').textContent).toBe('25:00')
  wait(5_000)
  expect(screen.getByRole('timer').textContent).toBe('25:00')
  expect(location.search + location.hash).toBe('?x=1#y')
  expect(document.activeElement).toBe(field())
})
it('il goal ricevuto resta dopo una ricarica, una volta sola', () => {
  const first = open('?goal=Fattura')
  fireEvent.change(field(), { target: { value: 'Fattura di dicembre' } })
  first.unmount()
  render(<App />)
  expect(field().value).toBe('Fattura di dicembre')
})
it('apre il timer se era chiuso e lo porta davanti', () => {
  localStorage.setItem('focusroom.layout', JSON.stringify({ timer: { x: 32, y: 144, open: false } }))
  open('?goal=Fattura')
  const z = (id: string) => Number(document.getElementById(`widget-${id}`)!.style.zIndex)
  expect(z('timer')).toBeGreaterThan(z('mixer'))
  expect(z('timer')).toBeGreaterThan(z('parking'))
})
it('con il timer in corso non tocca il goal: il nuovo resta per dopo', () => {
  const first = render(<App />)
  fireEvent.change(field(), { target: { value: 'Capitolo' } })
  click('Avvia')
  first.unmount()
  open('?goal=Fattura')
  expect(shownGoal()).toBe('Capitolo')
  expect(screen.getByText('Dopo: Fattura')).toBeTruthy()
  wait(25 * 60_000) // inizia la pausa: ancora il goal di prima
  expect(screen.getByText('Dopo: Fattura')).toBeTruthy()
  click('Inizia la pausa')
  wait(5 * 60_000)
  expect(field().value).toBe('Fattura')
})
it('un titolo lunghissimo viene tagliato senza spezzare caratteri', () => {
  open(`?goal=${encodeURIComponent('a'.repeat(119) + '🎯' + 'b'.repeat(500))}`)
  expect(field().value).toBe('a'.repeat(119))
})
it('un goal vuoto non cancella nulla e viene tolto dall’indirizzo', () => {
  localStorage.setItem('focusroom.goal', '"Già scritto"')
  open('?goal=%20%20')
  expect(field().value).toBe('Già scritto')
  expect(location.search).toBe('')
})

const z = (id: string) => Number(document.getElementById(`widget-${id}`)!.style.zIndex)

it('cliccare un widget lo porta davanti', () => {
  render(<App />)
  expect(z('parking')).toBeGreaterThan(z('timer'))
  fireEvent.pointerDown(screen.getByRole('timer'))
  expect(z('timer')).toBeGreaterThan(z('parking'))
  act(() => { document.getElementById('widget-mixer')!.querySelector('button')!.focus() })
  expect(z('mixer')).toBeGreaterThan(z('timer'))
})
it('un widget si sposta con le frecce dalla sua barra', () => {
  render(<App />)
  const bar = screen.getByRole('group', { name: 'Pomodoro: sposta con le frecce' })
  const section = document.getElementById('widget-timer')!
  expect(bar.tabIndex).toBe(0)
  fireEvent.keyDown(bar, { key: 'ArrowRight' })
  fireEvent.keyDown(bar, { key: 'ArrowDown', shiftKey: true })
  expect([section.style.left, section.style.top]).toEqual(['42px', '184px'])
  for (let i = 0; i < 3; i++) fireEvent.keyDown(bar, { key: 'ArrowLeft', shiftKey: true })
  expect(section.style.left).toBe('0px')
  fireEvent.keyDown(bar.querySelector('button')!, { key: 'ArrowRight' })
  expect(section.style.left).toBe('0px')
})
it('la serie di giorni si aggiorna passata la mezzanotte', () => {
  vi.setSystemTime(new Date(2026, 11, 25, 23, 59))
  localStorage.setItem('focusroom.sessions', JSON.stringify([{ at: new Date(2026, 11, 24, 12).getTime(), minutes: 25, goal: '' }]))
  render(<App />)
  click('Diario')
  const streak = () => screen.getByText('Giorni di fila').nextElementSibling!.textContent
  expect(streak()).toBe('1')
  wait(2 * 60_000)
  expect(streak()).toBe('0')
})
it('l’elenco delle sveglie dice il giorno quando non è oggi', () => {
  render(<App />)
  click('Sveglie')
  const add = (time: string, label: string) => {
    fireEvent.change(screen.getByLabelText('Ora'), { target: { value: time } })
    fireEvent.change(screen.getByLabelText('Promemoria'), { target: { value: label } })
    click('Aggiungi')
  }
  add('09:00', 'domattina')
  add('11:00', 'fra poco')
  const row = (label: string) => screen.getByText(label, { exact: false, selector: 'li span' }).textContent
  expect(row('domattina')).toContain('domani')
  expect(row('fra poco')).not.toMatch(/domani|oggi|dic/)
  wait(14 * 60 * 60_000 + 60_000) // dopo mezzanotte «domani» è diventato oggi, e le 11 sono di ieri
  expect(row('domattina')).not.toContain('domani')
  expect(row('fra poco')).toContain('25 dic')
})
it('anche il primo «Inspira» parte da piccolo e poi cresce', () => {
  render(<App />)
  click('Medita')
  click('1 minuto')
  const breath = () => document.querySelector('.breath')!
  expect(breath().textContent).toBe('Inspira')
  expect(breath().classList.contains('in')).toBe(false)
  wait(250)
  expect(breath().classList.contains('in')).toBe(true)
})
