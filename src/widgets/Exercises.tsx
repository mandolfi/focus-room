import { useState } from 'react'
import { t, type Lang, type MessageKey } from '../i18n/t'

const EXERCISES: { title: MessageKey; how: MessageKey; art: string }[] = [
  { title: 'exFist', how: 'exFistHow', art: 'fist' },
  { title: 'exTap', how: 'exTapHow', art: 'tap' },
  { title: 'exFar', how: 'exFarHow', art: 'far' },
  { title: 'exWrist', how: 'exWristHow', art: 'wrist' },
  { title: 'exWater', how: 'exWaterHow', art: 'water' },
  { title: 'exSpread', how: 'exSpreadHow', art: 'spread' },
  { title: 'exStand', how: 'exStandHow', art: 'stand' },
]

function Art({ art }: { art: string }) {
  if (art === 'far') return <><path d="M6 40q26-30 52 0-26 30-52 0z" fill="none" /><circle className="look" cx="32" cy="40" r="8" /></>
  if (art === 'water') return <><path d="M18 14h28l-4 42H22z" fill="none" /><path className="sip" d="M21 30h22l-3 24H24z" /></>
  if (art === 'stand') return <g className="stretch"><circle cx="32" cy="12" r="6" /><path d="M32 20v22M32 26L18 12M32 26l14-14M32 42L22 58M32 42l10 16" fill="none" /></g>
  // Una mano: palmo e cinque dita, mosse in modo diverso per ogni esercizio.
  return (
    <g className={`hand ${art}`}>
      {[[14, 22], [23, 14], [32, 11], [41, 15]].map(([x, y], i) => (
        <rect key={x} className={`finger f${i}`} x={x} y={y} width="8" height={42 - y} rx="4" />
      ))}
      <rect className="thumb" x="47" y="30" width="8" height="20" rx="4" transform="rotate(35 51 40)" />
      <rect x="14" y="36" width="35" height="24" rx="11" />
    </g>
  )
}

export function Exercises({ lang, onSkip }: { lang: Lang; onSkip: () => void }) {
  const [index, setIndex] = useState(() => Math.floor(Date.now() / 60_000) % EXERCISES.length)
  const ex = EXERCISES[index]
  return (
    <aside className="exercise" aria-label={t(lang, 'exercise')}>
      <svg viewBox="0 0 64 64" aria-hidden="true"><Art art={ex.art} /></svg>
      <div>
        <h2>{t(lang, ex.title)}</h2>
        <p>{t(lang, ex.how)}</p>
        <div className="row">
          <button type="button" onClick={() => setIndex((index + 1) % EXERCISES.length)}>{t(lang, 'another')}</button>
          <button type="button" onClick={onSkip}>{t(lang, 'skip')}</button>
        </div>
      </div>
    </aside>
  )
}
