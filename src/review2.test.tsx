import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import { beep } from './sound'

afterEach(() => vi.unstubAllGlobals())

it('con l’audio ancora bloccato dal browser i bip non si accumulano', () => {
  const createOscillator = vi.fn()
  vi.stubGlobal('AudioContext', class { state = 'suspended'; resume = () => Promise.resolve(); createOscillator = createOscillator })
  beep()
  beep()
  expect(createOscillator).not.toHaveBeenCalled()
})
it('Esc chiude la meditazione anche dopo l’avvio', () => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Medita' }))
  fireEvent.click(screen.getByRole('button', { name: '1 minuto' }))
  fireEvent.keyDown(document.body, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
})
