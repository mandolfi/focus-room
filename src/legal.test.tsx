import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Legal } from './pages/Legal'

it.each([['it-IT', 'Responsabile'], ['en-GB', 'Controller']])('la privacy (%s) dice chi gestisce il sito e come contattarlo', (language, word) => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language)
  render(<Legal />)
  const text = document.querySelector('.legal')!.textContent!
  expect(text).toContain(word)
  expect(text).toContain('Marco Andolfi')
  expect(document.querySelector('a[href="mailto:andolfi.marco@gmail.com"]')).not.toBeNull()
})
