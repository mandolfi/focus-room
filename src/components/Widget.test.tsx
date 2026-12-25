import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Widget } from './Widget'

const setup = () => {
  const onMove = vi.fn()
  const onClose = vi.fn()
  render(
    <Widget id="timer" title="Timer" closeLabel="Chiudi" box={{ x: 10, y: 20, open: true }} onMove={onMove} onClose={onClose}>
      ciao
    </Widget>,
  )
  return { onMove, onClose }
}

// jsdom non ha PointerEvent con coordinate: usiamo un MouseEvent con lo stesso nome.
const pointer = (el: Element, type: string, x: number, y: number) =>
  fireEvent(el, new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }))

it('trascinando la barra comunica la nuova posizione', () => {
  const { onMove } = setup()
  const bar = screen.getByText('Timer').parentElement!
  pointer(bar, 'pointerdown', 100, 100)
  pointer(bar, 'pointermove', 130, 140)
  pointer(bar, 'pointerup', 130, 140)
  expect(onMove).toHaveBeenLastCalledWith(40, 60)
})

it('il bottone chiude', () => {
  const { onClose } = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Chiudi' }))
  expect(onClose).toHaveBeenCalled()
})
