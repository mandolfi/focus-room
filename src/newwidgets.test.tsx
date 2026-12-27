import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { convert, shiftZone } from './domain/convert'
import { dayKey, daysUntil, weekKey } from './domain/dates'
import { Legal } from './pages/Legal'

const at = (day: number, h = 10, m = 0) => new Date(2026, 11, day, h, m) // 21 dicembre 2026 = lunedì
beforeEach(() => {
  vi.useFakeTimers({ now: at(21) })
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const value = (label: string) => (screen.getByLabelText(label) as HTMLInputElement).value
const widget = (id: string) => document.getElementById(`widget-${id}`)!
const reopen = (first: { unmount: () => void }, when: Date) => { first.unmount(); vi.setSystemTime(when); return render(<App />) }

it('date: giorno, lunedì della settimana, giorni mancanti', () => {
  expect(dayKey(at(27).getTime())).toBe('2026-12-27')
  expect(weekKey(at(27).getTime())).toBe('2026-12-21')
  expect(weekKey(at(21, 0).getTime())).toBe('2026-12-21')
  expect(daysUntil('2027-01-02', at(21, 23).getTime())).toBe(12)
})
it('le 3 cose: oggi si svuota domani, la settimana resta fino al lunedì dopo', () => {
  const first = render(<App />)
  type('Oggi 1', 'relazione')
  type('Settimana 1', 'lanciare il sito')
  const second = reopen(first, at(22))
  expect(value('Oggi 1')).toBe('')
  expect(value('Settimana 1')).toBe('lanciare il sito')
  reopen(second, at(28))
  expect(value('Settimana 1')).toBe('')
  expect(widget('three').textContent).toContain('lunedì')
})
it('una delle 3 cose diventa l’obiettivo del pomodoro', () => {
  render(<App />)
  type('Oggi 2', 'chiamare Anna')
  click('Concentrati su: chiamare Anna')
  expect((document.getElementById('goal') as HTMLInputElement).value).toBe('chiamare Anna')
})
it('all’ora della review il widget si apre una volta; «da dove riparto» torna il giorno dopo', () => {
  const first = render(<App />)
  expect(widget('review')).toBeNull()
  act(() => { vi.setSystemTime(at(21, 18, 1)); vi.advanceTimersByTime(31_000) })
  type('Cosa ho finito', 'la bozza')
  type('Da dove riparto domani', 'dalle immagini')
  expect(within(widget('review')).queryByLabelText('Com’è andata la settimana')).toBeNull()
  fireEvent.click(within(widget('review')).getByRole('button', { name: 'Chiudi' }))
  act(() => { vi.advanceTimersByTime(60_000) })
  expect(widget('review')).toBeNull()
  reopen(first, at(22, 9))
  expect(widget('three').textContent).toContain('dalle immagini')
})
it('dal venerdì c’è anche la review della settimana', () => {
  vi.setSystemTime(at(25, 19))
  render(<App />)
  type('Com’è andata la settimana', 'bene')
  expect(value('Cosa porto nella prossima')).toBe('')
})
it('orologio e data', () => {
  render(<App />)
  click('Orologio')
  expect(widget('clock').textContent).toContain('10:00')
  expect(widget('clock').textContent).toContain('lunedì 21 dicembre')
  act(() => { vi.advanceTimersByTime(61_000) })
  expect(widget('clock').textContent).toContain('10:01')
})
it('conto alla rovescia: aggiunge, conta e toglie', () => {
  render(<App />)
  click('Conto alla rovescia')
  const box = within(widget('countdown'))
  type('Che cosa aspetti', 'consegna')
  type('Data', '2027-01-02')
  fireEvent.click(box.getByRole('button', { name: 'Aggiungi' }))
  expect(widget('countdown').textContent).toContain('mancano 12 giorni')
  fireEvent.click(box.getByRole('button', { name: 'Elimina' }))
  expect(widget('countdown').textContent).not.toContain('consegna')
})
it('il mantra del giorno cambia il giorno dopo e a richiesta', () => {
  const first = render(<App />)
  const quote = () => widget('quote').querySelector('blockquote')!.textContent
  const today = quote()
  click('Un altro mantra')
  expect(quote()).not.toBe(today)
  const second = reopen(first, at(22))
  const tomorrow = quote()
  expect(tomorrow).not.toBe(today)
  second.unmount()
})
it('convertitore: unità, fusi e valute', async () => {
  expect(convert('length', 1, 'km', 'm')).toBe(1000)
  expect(convert('temperature', 100, 'C', 'F')).toBe(212)
  expect(convert('weight', 1, 'lb', 'kg')).toBeCloseTo(0.4536, 3)
  expect(shiftZone('12:00', 'Europe/Rome', 'Asia/Tokyo', at(21).getTime())).toBe('20:00')
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify({ rates: { USD: 1.1 } })))))
  render(<App />)
  click('Convertitore')
  type('Valore', '2')
  expect(widget('converter').textContent).toContain('1,243')
  expect(fetch).not.toHaveBeenCalled()
  type('Cosa converti', 'currency')
  await act(async () => {})
  expect(widget('converter').textContent).toContain('2,2')
})
it('le mie app si aprono in una nuova scheda', () => {
  render(<App />)
  click('Le mie app')
  const links = [...widget('apps').querySelectorAll('a')]
  expect(links.length).toBeGreaterThanOrEqual(14)
  expect(links.every((a) => a.target === '_blank' && a.rel.includes('noopener'))).toBe(true)
  expect(links.map((a) => a.href)).toContain('https://agendo-prop-tech7.vercel.app/')
})
it('la privacy parla dei cambi', () => {
  render(<Legal />)
  expect(document.querySelector('.legal')!.textContent).toContain('frankfurter')
})
