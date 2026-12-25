import { useState } from 'react'
import { EMPTY, press, type Key } from '../domain/calculator'

const KEYS: Key[] = ['C', '⌫', '%', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '=']
const LABEL: Partial<Record<Key, string>> = { '/': '÷', '*': '×', '-': '−' }
const KEYBOARD: Record<string, Key> = { Enter: '=', Escape: 'C', Backspace: '⌫', ',': '.' }

export function Calculator() {
  const [calc, setCalc] = useState(EMPTY)
  const tap = (key: Key) => setCalc((c) => press(c, key))

  return (
    <div className="calc" tabIndex={0}
      onKeyDown={(e) => {
        const key = KEYBOARD[e.key] ?? (KEYS.includes(e.key as Key) ? (e.key as Key) : null)
        if (!key || e.ctrlKey || e.metaKey) return
        e.preventDefault()
        tap(key)
      }}>
      <output>{calc.display}</output>
      <div className="keys">
        {KEYS.map((key) => (
          <button key={key} type="button" className={key === '=' ? 'primary' : key === '0' ? 'wide' : ''} onClick={() => tap(key)}>
            {LABEL[key] ?? key}
          </button>
        ))}
      </div>
    </div>
  )
}
