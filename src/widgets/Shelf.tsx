import { t, type Lang } from '../i18n/t'
import { prizeKind } from '../domain/prizes'

const COLORS = ['#f2b661', '#9fc58b', '#d98ea0']

function Art({ kind, color }: { kind: ReturnType<typeof prizeKind>; color: string }) {
  if (kind === 'plant') return (
    <>
      <g className="sway" fill="#6f9e5c"><ellipse cx="22" cy="24" rx="7" ry="14" transform="rotate(-35 22 24)" /><ellipse cx="42" cy="24" rx="7" ry="14" transform="rotate(35 42 24)" /><ellipse cx="32" cy="18" rx="7" ry="16" /></g>
      <path d="M18 36h28l-5 24H23z" fill={color} />
    </>
  )
  if (kind === 'cat') return (
    <>
      <path className="tail" d="M46 56q16 0 12-20" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="32" cy="46" rx="17" ry="14" fill={color} />
      <path d="M19 26l2-18 9 9h4l9-9 2 18z" fill={color} /><circle cx="32" cy="27" r="13" fill={color} />
      <g className="blink" fill="#221a0e"><circle cx="27" cy="26" r="2" /><circle cx="37" cy="26" r="2" /></g>
    </>
  )
  return (
    <g className="drive">
      <path d="M6 48q0-10 10-10l6-12h20l8 12q9 1 9 10v4H6z" fill={color} />
      <path d="M25 29h8v9h-13zM36 29h5l6 9H36z" fill="#1b1e24" />
      <circle cx="18" cy="52" r="7" fill="#1b1e24" /><circle cx="47" cy="52" r="7" fill="#1b1e24" />
    </g>
  )
}

export function Shelf({ lang, count, still, className }: { lang: Lang; count: number; still: boolean; className: string }) {
  if (!count) return null
  return (
    <div className={`shelf ${still ? 'still' : ''} ${className}`}>
      {Array.from({ length: Math.min(count, 18) }, (_, i) => (
        <svg key={i} className="prize" viewBox="0 0 64 64" role="img" aria-label={t(lang, prizeKind(i))}>
          <Art kind={prizeKind(i)} color={COLORS[i % 3]} />
        </svg>
      ))}
    </div>
  )
}
