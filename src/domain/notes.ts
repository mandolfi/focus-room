/** Un tratto è la sequenza x1,y1,x2,y2… nel riquadro 260×200 del foglio. */
export type Stroke = number[]
export interface Note { id: string; kind: 'text' | 'draw'; x: number; y: number; text: string; strokes: Stroke[] }

export const MAX_NOTES = 20

export const isNotes = (v: unknown): v is Note[] =>
  Array.isArray(v) && v.every((n) =>
    typeof n?.id === 'string' && (n.kind === 'text' || n.kind === 'draw') &&
    Number.isFinite(n.x) && Number.isFinite(n.y) && typeof n.text === 'string' &&
    Array.isArray(n.strokes) && n.strokes.every((s: unknown) => Array.isArray(s) && s.every(Number.isFinite)))

export const newNote = (kind: Note['kind'], count: number): Note => ({
  id: crypto.randomUUID(), kind, text: '', strokes: [],
  x: 32 + (count % 4) * 290 + Math.floor(count / 4) * 24, y: 540 + Math.floor(count / 4) * 24,
})

export const isEmpty = (n: Note) => !n.text.trim() && n.strokes.length === 0
