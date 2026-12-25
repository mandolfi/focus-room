import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { MANTRAS, TECHNIQUES } from './domain/meditations'

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 25, 10, 0) })
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
})
afterEach(() => vi.useRealTimers())

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (s: number) => act(() => { vi.advanceTimersByTime(s * 1000) })
const dialog = () => screen.getByRole('dialog').textContent!
const open = () => { render(<App />); click('Medita') }

it('ci sono più tecniche e più mantra, anche lunghi, nelle due lingue', () => {
  expect(TECHNIQUES.length).toBeGreaterThanOrEqual(6)
  for (const lang of ['it', 'en'] as const) {
    expect(MANTRAS[lang].length).toBeGreaterThanOrEqual(8)
    expect(Math.max(...MANTRAS[lang].map((m) => m.length))).toBeGreaterThan(60)
    for (const tech of TECHNIQUES) expect(tech.messages[lang].length).toBeGreaterThanOrEqual(8)
  }
})
it('respiro quadrato: inspira, trattieni, espira, pausa, quattro secondi ciascuno', () => {
  open()
  click(/Respiro quadrato/)
  click('1 minuto')
  const seen = []
  for (let i = 0; i < 4; i++) { seen.push(document.querySelector('.breath')!.textContent); wait(4) }
  expect(seen).toEqual(['Inspira', 'Trattieni', 'Espira', 'Pausa'])
})
it('il viaggio nel corpo segue un percorso dall’inizio alla fine', () => {
  open()
  click(/Viaggio nel corpo/)
  click('3 minuti')
  const path = TECHNIQUES.find((t) => t.id === 'body')!.messages.it
  expect(dialog()).toContain(path[0])
  wait(178)
  expect(dialog()).toContain(path[path.length - 1])
})
it('il mantra scritto accetta frasi lunghe e la tecnica scelta si ricorda', () => {
  open()
  expect((screen.getByLabelText('Il tuo mantra') as HTMLInputElement).maxLength).toBe(200)
  click(/4-7-8/)
  fireEvent.keyDown(document.body, { key: 'Escape' })
  click('Medita')
  expect(screen.getByRole('button', { name: /4-7-8/ }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('button', { name: '10 minuti' })).toBeTruthy()
})
