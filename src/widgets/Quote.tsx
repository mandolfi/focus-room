import { useState } from 'react'
import { dayKey } from '../domain/dates'
import { quoteFor } from '../domain/quotes'
import { useNow } from '../hooks/useNow'
import { t, type Lang } from '../i18n/t'

export function Quote({ lang }: { lang: Lang }) {
  const day = dayKey(useNow())
  const [skip, setSkip] = useState(0)
  return (
    <div className="quote">
      <blockquote>{quoteFor(lang, day, skip)}</blockquote>
      <button type="button" onClick={() => setSkip(skip + 1)}>{t(lang, 'anotherQuote')}</button>
    </div>
  )
}
