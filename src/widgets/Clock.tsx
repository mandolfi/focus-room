import { useNow } from '../hooks/useNow'
import type { Lang } from '../i18n/t'

export function Clock({ lang }: { lang: Lang }) {
  const now = new Date(useNow(1000))
  return (
    <div className="clock">
      <p className="hour">{now.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}</p>
      <p>{now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
    </div>
  )
}
