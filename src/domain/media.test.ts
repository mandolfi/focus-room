import { describe, expect, it } from 'vitest'
import { embedUrl, parseYouTube, streamUrl } from './media'

const embed = (text: string) => {
  const ref = parseYouTube(text)
  return ref && embedUrl(ref)
}
const BASE = 'https://www.youtube-nocookie.com/embed/'
const LIST = 'PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG'

describe('link YouTube', () => {
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    [' https://youtube.com/watch?v=dQw4w9WgXcQ&t=10 ', 'dQw4w9WgXcQ'],
    ['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://music.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ?si=abc', 'dQw4w9WgXcQ'],
    ['youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    [`https://www.youtube.com/playlist?list=${LIST}`, `videoseries?list=${LIST}`],
    [`https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=${LIST}`, `dQw4w9WgXcQ?list=${LIST}`],
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=WL', 'dQw4w9WgXcQ'],
  ])('accetta %s', (text, path) => expect(embed(text)).toBe(BASE + path))

  it.each([
    '',
    'ciao',
    'https://vimeo.com/123456',
    'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ',
    'https://evil.example/watch?v=dQw4w9WgXcQ',
    'https://youtube.com@evil.example/watch?v=dQw4w9WgXcQ',
    'javascript:alert(1)//youtu.be/dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v=troppo-corto',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ%22onload',
    'https://www.youtube.com/playlist?list=a%26autoplay%3D1',
    'https://www.youtube.com/@canale',
    'https://youtu.be/dQw4w9WgXcQ/altro',
  ])('rifiuta %s', (text) => expect(parseYouTube(text)).toBeNull())
})

describe('indirizzo radio', () => {
  it('accetta solo https', () => {
    expect(streamUrl(' https://radio.example/stream.mp3 ')).toBe('https://radio.example/stream.mp3')
    for (const bad of ['', 'radio', 'http://radio.example/s', 'javascript:alert(1)', 'data:audio/mp3,x', 'https://u:p@radio.example/s']) {
      expect(streamUrl(bad)).toBeNull()
    }
  })
})
