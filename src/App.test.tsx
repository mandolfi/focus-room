import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT'))

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const widget = (id: string) => document.getElementById(`widget-${id}`)!
const park = (text: string) => {
  const field = screen.getByPlaceholderText('Parcheggia un pensiero e premi Invio')
  fireEvent.change(field, { target: { value: text } })
  fireEvent.submit(field.closest('form')!)
}

it('in lavoro restano timer e campo rapido', () => {
  render(<App />)
  click('Avvia')
  expect(widget('mixer').classList).toContain('zen-hidden')
  expect(widget('parking').classList).toContain('zen-hidden')
  expect(widget('timer').classList).not.toContain('zen-hidden')
  park('pagare la bolletta')
  expect(screen.getByText('pagare la bolletta')).toBeTruthy()
  click('Mostra tutto')
  expect(widget('mixer').classList).not.toContain('zen-hidden')
})
it('ignora i pensieri vuoti, spunta ed elimina', () => {
  render(<App />)
  park('   ')
  expect(screen.getByText('Niente in sospeso.')).toBeTruthy()
  park('chiamare')
  fireEvent.click(screen.getByRole('checkbox', { name: 'chiamare' }))
  expect((screen.getByRole('checkbox', { name: 'chiamare' }) as HTMLInputElement).checked).toBe(true)
  click('Elimina')
  expect(screen.queryByText('chiamare')).toBeNull()
})
it('in pausa il parcheggio si riapre', () => {
  vi.useFakeTimers({ now: 0 })
  render(<App />)
  fireEvent.click(widget('parking').querySelector('button[aria-label="Chiudi"]')!)
  expect(widget('parking')).toBeNull()
  click('Avvia')
  act(() => { vi.advanceTimersByTime(25 * 60_000) })
  expect(widget('parking')).toBeTruthy()
  vi.useRealTimers()
})
it('cambiare stanza cambia sfondo e mix', () => {
  render(<App />)
  click('Spiaggia')
  expect(document.querySelector<HTMLElement>('.room')!.style.backgroundImage).toContain('beach.webp')
  expect((screen.getByLabelText('Spiaggia') as HTMLInputElement).value).toBe('0.7')
})
it('avvisa se non si può salvare', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  render(<App />)
  expect(screen.getByRole('alert').textContent).toContain('non permette di salvare')
})
