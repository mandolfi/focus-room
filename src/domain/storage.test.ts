import { expect, it, vi } from 'vitest'
import { load, save } from './storage'

const isNum = (v: unknown): v is number => typeof v === 'number'

it('JSON corrotto: valore iniziale', () => {
  localStorage.setItem('focusroom.x', '{')
  expect(load('x', 7, isNum)).toBe(7)
})
it('tipo sbagliato: valore iniziale', () => {
  localStorage.setItem('focusroom.x', '"a"')
  expect(load('x', 7, isNum)).toBe(7)
})
it('salva e rilegge', () => {
  expect(save('x', 3)).toBe(true)
  expect(load('x', 7, isNum)).toBe(3)
})
it('quota piena: false, nessuna eccezione', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  expect(save('x', 1)).toBe(false)
})
