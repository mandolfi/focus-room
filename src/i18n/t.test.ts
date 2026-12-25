import { expect, it } from 'vitest'
import { detectLang, t } from './t'

it('lingua dal browser', () => {
  expect(detectLang('it-IT')).toBe('it')
  expect(detectLang('de-DE')).toBe('en')
})
it('traduce', () => {
  expect(t('it', 'start')).toBe('Avvia')
  expect(t('en', 'start')).toBe('Start')
})
