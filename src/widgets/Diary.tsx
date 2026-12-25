import { useState } from 'react'
import { nextThreshold, stats, unlocked, type Session } from '../domain/progress'
import { prizeKind } from '../domain/prizes'
import { t, type Lang } from '../i18n/t'

export function Diary({ lang, log }: { lang: Lang; log: Session[] }) {
  const [now] = useState(() => Date.now())
  const s = stats(log, now)
  const next = nextThreshold(s.xp)
  const rows = [
    ['hours', (s.xp / 60).toLocaleString(lang, { maximumFractionDigits: 1 })],
    ['sessions', s.sessions],
    ['goals', s.goals],
    ['streak', s.streak],
  ] as const
  return (
    <div className="diary">
      <p className="xp">{s.xp} XP</p>
      <progress value={s.xp} max={next} />
      <p className="empty">{next - s.xp} XP → {t(lang, prizeKind(unlocked(s.xp)))}</p>
      <dl>
        {rows.map(([key, value]) => (
          <div key={key}><dt>{t(lang, key)}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </div>
  )
}
