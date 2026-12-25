import { expect, it } from 'vitest'
import { clamp } from './layout'

const size = { w: 200, h: 100 }
const view = { w: 800, h: 600 }

it('riporta dentro a destra e in basso', () => {
  expect(clamp({ x: 900, y: 700, open: true }, size, view)).toEqual({ x: 600, y: 500, open: true })
})
it('riporta dentro a sinistra e in alto', () => {
  expect(clamp({ x: -50, y: -50, open: true }, size, view)).toEqual({ x: 0, y: 0, open: true })
})
it('finestra più piccola del widget', () => {
  expect(clamp({ x: 40, y: 40, open: true }, size, { w: 150, h: 80 })).toEqual({ x: 0, y: 0, open: true })
})
