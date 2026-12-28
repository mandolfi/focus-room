import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Widget } from './Widget'

it('un widget finito sotto la barra in alto viene riportato giù, dove si può afferrare', () => {
  const bar = document.body.appendChild(Object.assign(document.createElement('nav'), { className: 'bar' }))
  vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue({ bottom: 68 } as DOMRect)
  const onMove = vi.fn()
  render(<Widget id="clock" title="Orologio" closeLabel="Chiudi" box={{ x: 100, y: 0, open: true }} onMove={onMove}>ora</Widget>)
  expect(onMove).toHaveBeenCalledWith(100, 68)
  bar.remove()
})
