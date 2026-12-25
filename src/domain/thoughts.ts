export interface Thought { id: string; text: string; done: boolean }

export const isThoughts = (v: unknown): v is Thought[] =>
  Array.isArray(v) && v.every((x) => typeof x?.id === 'string' && typeof x.text === 'string' && typeof x.done === 'boolean')
