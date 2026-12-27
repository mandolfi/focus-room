export interface Item { text: string; done: boolean }
export interface Three { days: Record<string, Item[]>; weeks: Record<string, Item[]> }
export type Answers = Record<string, string>
export interface Reviews { days: Record<string, Answers>; weeks: Record<string, Answers> }

export const DAY_QUESTIONS = ['reviewDone', 'reviewLeft', 'reviewNext'] as const
export const WEEK_QUESTIONS = ['reviewWeek', 'reviewCarry'] as const

export const emptyThree: Three = { days: {}, weeks: {} }
export const emptyReviews: Reviews = { days: {}, weeks: {} }

export const items = (list: Item[] | undefined): Item[] => [0, 1, 2].map((i) => list?.[i] ?? { text: '', done: false })

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const every = (v: unknown, ok: (x: unknown) => boolean) => isRecord(v) && Object.values(v).every(ok)

const isList = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x?.text === 'string' && typeof x.done === 'boolean')
export const isThree = (v: unknown): v is Three => isRecord(v) && every(v.days, isList) && every(v.weeks, isList)

const isAnswers = (v: unknown) => every(v, (x) => typeof x === 'string')
export const isReviews = (v: unknown): v is Reviews => isRecord(v) && every(v.days, isAnswers) && every(v.weeks, isAnswers)

export const written = (answers: Answers | undefined) => Object.values(answers ?? {}).some((x) => x.trim())

/** L'ultimo «da dove riparto» scritto prima di oggi. */
export const restartNote = (reviews: Reviews, today: string) => {
  const last = Object.keys(reviews.days).filter((d) => d < today && reviews.days[d].reviewNext?.trim()).sort().at(-1)
  return last ? reviews.days[last].reviewNext : ''
}
