import { useState } from 'react'
import type { Thought } from '../domain/thoughts'
import { t, type Lang } from '../i18n/t'

export function Capture({ lang, onAdd }: { lang: Lang; onAdd: (text: string) => void }) {
  const [text, setText] = useState('')
  return (
    <form className="capture" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onAdd(text.trim()); setText('') }}>
      <input value={text} maxLength={200} aria-label={t(lang, 'parking')} placeholder={t(lang, 'parkPlaceholder')} onChange={(e) => setText(e.target.value)} />
    </form>
  )
}

export function Parking({ lang, items, onChange }: { lang: Lang; items: Thought[]; onChange: (items: Thought[]) => void }) {
  if (!items.length) return <p className="empty">{t(lang, 'parkEmpty')}</p>
  return (
    <ul className="thoughts">
      {items.map((item) => (
        <li key={item.id}>
          <label className={item.done ? 'done' : ''}>
            <input type="checkbox" checked={item.done} onChange={() => onChange(items.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))} />
            {item.text}
          </label>
          <button type="button" aria-label={t(lang, 'remove')} onClick={() => onChange(items.filter((x) => x.id !== item.id))}>×</button>
        </li>
      ))}
    </ul>
  )
}
