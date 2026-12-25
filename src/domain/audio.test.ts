import { existsSync, readFileSync, statSync } from 'node:fs'
import { expect, it } from 'vitest'
import { CHANNELS, tracks } from './audio'
import { ROOMS } from './rooms'

it.each(CHANNELS.flatMap(tracks))('%s: file sotto i 4 MB e citato nei crediti', (id) => {
  const file = `public/audio/${id}.mp3`
  expect(existsSync(file)).toBe(true)
  expect(statSync(file).size).toBeLessThan(4 * 1024 * 1024)
  expect(readFileSync('CREDITS.md', 'utf8')).toContain(`| ${id}.mp3 |`)
})
it('il piano ha più brani, a partire dalla prima Gymnopédie', () => {
  expect(tracks('piano')[0]).toBe('piano')
  expect(tracks('piano').length).toBeGreaterThanOrEqual(5)
  expect(tracks('rain')).toEqual(['rain'])
})
it('le stanze usano solo canali disponibili', () => {
  for (const room of ROOMS) for (const id of Object.keys(room.mix)) expect(CHANNELS).toContain(id)
})
