import { useEffect, useState } from 'react'
import { load, save, watch } from '../domain/storage'

/** Uno stato che resta nel browser e segue le altre schede. `isValid` deve essere stabile. */
export function useStored<T>(key: string, fallback: T, isValid: (v: unknown) => v is T) {
  const [value, setValue] = useState(() => load(key, fallback, isValid))
  useEffect(() => watch(key, isValid, setValue), [key, isValid])
  useEffect(() => { save(key, value) }, [key, value])
  return [value, setValue] as const
}
