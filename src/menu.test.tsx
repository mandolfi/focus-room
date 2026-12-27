import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => { vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT') })
const menu = () => screen.getByText('Widget', { selector: 'summary' }).closest('details')!
const open = () => { menu().open = true; fireEvent(menu(), new Event('toggle')) }

it('widget, post-it e disegno stanno in un solo menu', () => {
  render(<App />)
  expect(menu().open).toBe(false)
  for (const name of ['Pomodoro', 'Le 3 cose', 'Radio', 'Le mie app', '+ Post-it', '+ Disegno']) {
    expect(menu().contains(screen.getByRole('button', { name, hidden: true }))).toBe(true)
  }
  expect(menu().contains(screen.getByRole('button', { name: 'Medita' }))).toBe(false)
})
it('il menu resta aperto mentre si scelgono widget e si chiude con Esc o cliccando fuori', () => {
  render(<App />)
  open()
  fireEvent.click(screen.getByRole('button', { name: 'Orologio' }))
  expect(menu().open).toBe(true)
  fireEvent.keyDown(document.body, { key: 'Escape' })
  expect(menu().open).toBe(false)
  open()
  fireEvent.pointerDown(document.body)
  expect(menu().open).toBe(false)
})
