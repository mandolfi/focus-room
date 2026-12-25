export const MAX_GOAL = 120

/** Il goal passato da Agendo con `?goal=`: una riga di al massimo 120 caratteri, '' se manca. */
export const goalFrom = (search: string): string =>
  (new URLSearchParams(search).get('goal') ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_GOAL)
    .replace(/[\uD800-\uDBFF]$/, '') // mezza emoji rimasta dal taglio
    .trimEnd()
