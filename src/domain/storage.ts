const PREFIX = 'focusroom.'

let onError = () => {}
export const onSaveError = (listener: () => void) => { onError = listener }

export function load<T>(key: string, fallback: T, isValid: (v: unknown) => v is T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    const value: unknown = JSON.parse(raw)
    return isValid(value) ? value : fallback
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    onError()
    return false
  }
}

/** Riprende ciò che un'altra scheda ha salvato, per non sovrascriverlo. */
export function watch<T>(key: string, isValid: (v: unknown) => v is T, apply: (value: T) => void): () => void {
  const listener = (e: StorageEvent) => {
    if (e.key !== PREFIX + key || e.newValue === null) return
    try {
      const value: unknown = JSON.parse(e.newValue)
      if (isValid(value)) apply(value)
    } catch { /* valore illeggibile: teniamo il nostro */ }
  }
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}
