import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT'))
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const notes = () => [...document.querySelectorAll('.widget.note')]
const closeFirst = () => fireEvent.click(notes()[0].querySelector('button[aria-label="Chiudi"]')!)
const pointer = (el: Element, type: string, x: number, y: number) =>
  fireEvent(el, new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }))

it('un post-it di testo si scrive e resta dopo la ricarica', () => {
  const first = render(<App />)
  click('+ Post-it')
  fireEvent.change(screen.getByRole('textbox', { name: 'Post-it' }), { target: { value: 'comprare il latte' } })
  first.unmount()
  render(<App />)
  expect((screen.getByRole('textbox', { name: 'Post-it' }) as HTMLTextAreaElement).value).toBe('comprare il latte')
})
it('si disegna a mano e si annulla l’ultimo tratto', () => {
  const first = render(<App />)
  click('+ Disegno')
  const pad = screen.getByRole('img', { name: 'Disegno a mano' })
  pointer(pad, 'pointerdown', 10, 10)
  pointer(pad, 'pointermove', 40, 50)
  pointer(pad, 'pointerup', 40, 50)
  pointer(pad, 'pointermove', 90, 90)
  expect(pad.querySelectorAll('polyline')).toHaveLength(1)
  expect(pad.querySelector('polyline')!.getAttribute('points')).toBe('10,10 40,50')
  first.unmount()
  render(<App />)
  expect(document.querySelectorAll('polyline')).toHaveLength(1)
  click('Annulla tratto')
  expect(document.querySelectorAll('polyline')).toHaveLength(0)
})
it('chiudere un post-it pieno chiede conferma', () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  render(<App />)
  click('+ Post-it')
  fireEvent.change(screen.getByRole('textbox', { name: 'Post-it' }), { target: { value: 'x' } })
  closeFirst()
  expect(notes()).toHaveLength(1)
  confirm.mockReturnValue(true)
  closeFirst()
  expect(notes()).toHaveLength(0)
})
it('un post-it vuoto si chiude subito', () => {
  render(<App />)
  click('+ Post-it')
  closeFirst()
  expect(notes()).toHaveLength(0)
})
it('i post-it restano mentre il pomodoro gira', () => {
  render(<App />)
  click('+ Post-it')
  click('Avvia')
  expect(notes()[0].classList).not.toContain('zen-hidden')
})
it('la calcolatrice si apre dalla barra e calcola anche da tastiera', () => {
  render(<App />)
  click('Calcolatrice')
  for (const k of ['6', '×', '7', '=']) click(k)
  const out = () => document.querySelector('.calc output')!.textContent
  expect(out()).toBe('42')
  for (const key of ['Escape', '1', '0', '/', '4', 'Enter']) fireEvent.keyDown(document.querySelector('.calc')!, { key })
  expect(out()).toBe('2.5')
})
it('una disposizione salvata senza calcolatrice non viene persa', () => {
  const box = { x: 5, y: 7, open: true }
  localStorage.setItem('focusroom.layout', JSON.stringify({ timer: box, mixer: { ...box, open: false }, parking: box }))
  render(<App />)
  expect(document.getElementById('widget-mixer')).toBeNull()
  expect(document.getElementById('widget-calculator')).toBeNull()
})
