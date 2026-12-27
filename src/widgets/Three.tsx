import { items, type Item, type Three as Data } from '../domain/daily'
import { dayKey, weekKey } from '../domain/dates'
import { t, type Lang } from '../i18n/t'

interface Props { lang: Lang; now: number; data: Data; restart: string; onChange: (d: Data) => void; onFocus: (text: string) => void }

export function Three({ lang, now, data, restart, onChange, onFocus }: Props) {
  const sections = [
    { scope: 'days', key: dayKey(now), title: 'today' },
    { scope: 'weeks', key: weekKey(now), title: 'week' },
  ] as const
  return (
    <div className="three">
      {restart && <p className="restart">{t(lang, 'restartFrom')} <strong>{restart}</strong></p>}
      {sections.map(({ scope, key, title }) => {
        const list = items(data[scope][key])
        const set = (i: number, patch: Partial<Item>) =>
          onChange({ ...data, [scope]: { ...data[scope], [key]: list.map((x, j) => (j === i ? { ...x, ...patch } : x)) } })
        return (
          <fieldset key={scope}>
            <legend>{t(lang, title)}</legend>
            {scope === 'weeks' && new Date(now).getDay() === 1 && list.every((x) => !x.text) && <p className="empty">{t(lang, 'monday')}</p>}
            {list.map((item, i) => (
              <div key={i} className="item">
                <input type="checkbox" aria-label={`${t(lang, 'done')}: ${t(lang, title)} ${i + 1}`} checked={item.done} disabled={!item.text}
                  onChange={() => set(i, { done: !item.done })} />
                <input className={item.done ? 'done' : ''} aria-label={`${t(lang, title)} ${i + 1}`} value={item.text} maxLength={120}
                  onChange={(e) => set(i, { text: e.target.value, done: false })} />
                {item.text.trim() && !item.done && (
                  <button type="button" aria-label={`${t(lang, 'focusOn')}: ${item.text}`} title={t(lang, 'focusOn')} onClick={() => onFocus(item.text.trim())}>▶</button>
                )}
              </div>
            ))}
          </fieldset>
        )
      })}
    </div>
  )
}
