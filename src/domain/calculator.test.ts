import { expect, it } from 'vitest'
import { EMPTY, press, type Key } from './calculator'

const run = (keys: string) => [...keys].reduce((s, k) => press(s, k as Key), EMPTY).display

it.each([
  ['12+30=', '42'], ['9-12=', '-3'], ['6*7=', '42'], ['1/8=', '0.125'],
  ['0.1+0.2=', '0.3'], ['2+3*4=', '20'], ['5+=', '10'], ['7..5=', '7.5'],
  ['200+10%=', '220'], ['200-10%=', '180'], ['50*10%=', '5'], ['25%', '0.25'],
  ['12⌫', '1'], ['9C', '0'], ['2+3=4', '4'], ['8+-2=', '6'],
])('%s → %s', (keys, result) => expect(run(keys)).toBe(result))

it('dividere per zero dà errore e si ricomincia', () => {
  expect(run('1/0=')).toBe('Error')
  expect(run('1/0=7')).toBe('7')
})
