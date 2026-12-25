import { existsSync, readFileSync, statSync } from 'node:fs'
import { expect, it } from 'vitest'
import { CHANNELS } from './audio'
import { ROOMS } from './rooms'

it.each([...CHANNELS])('%s: file sotto i 3 MB e citato nei crediti', (id) => {
  const file = `public/audio/${id}.mp3`
  expect(existsSync(file)).toBe(true)
  expect(statSync(file).size).toBeLessThan(3 * 1024 * 1024)
  expect(readFileSync('CREDITS.md', 'utf8')).toContain(`| ${id}.mp3 |`)
})
it('le stanze usano solo canali disponibili', () => {
  for (const room of ROOMS) for (const id of Object.keys(room.mix)) expect(CHANNELS).toContain(id)
})
