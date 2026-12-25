import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import App from './App'

it('si scrive direttamente dentro il parcheggio', () => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('it-IT')
  render(<App />)
  const widget = within(document.querySelector<HTMLElement>('.parking')!)
  const input = widget.getByLabelText('Nuovo pensiero') as HTMLInputElement
  fireEvent.change(input, { target: { value: 'chiamare il dentista' } })
  fireEvent.submit(input.closest('form')!)
  expect(widget.getByText('chiamare il dentista')).toBeTruthy()
  expect(input.value).toBe('')
  expect(screen.getAllByText('chiamare il dentista')).toHaveLength(1)
})
