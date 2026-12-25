import { useRef, useState, type PointerEvent } from 'react'
import type { Stroke } from '../domain/notes'
import { t, type Lang } from '../i18n/t'

const W = 260
const H = 200
const points = (s: Stroke) => s.reduce((out, n, i) => out + (i === 0 ? '' : i % 2 ? ',' : ' ') + n, '')

export function Sketch({ lang, strokes, onChange }: { lang: Lang; strokes: Stroke[]; onChange: (s: Stroke[]) => void }) {
  const [current, setCurrent] = useState<Stroke | null>(null)
  const live = useRef<Stroke | null>(null)

  const at = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const fit = (v: number, size: number, max: number) => Math.round(Math.min(Math.max(size ? (v * max) / size : v, 0), max))
    return [fit(e.clientX - box.left, box.width, W), fit(e.clientY - box.top, box.height, H)]
  }
  const draw = (next: Stroke | null) => { live.current = next; setCurrent(next) }
  const end = () => {
    if (!live.current) return
    onChange([...strokes, live.current])
    draw(null)
  }

  return (
    <>
      <svg role="img" aria-label={t(lang, 'drawing')} viewBox={`0 0 ${W} ${H}`} className="sketch"
        onPointerDown={(e) => {
          try { e.currentTarget.setPointerCapture?.(e.pointerId) } catch { /* puntatore già rilasciato */ }
          draw(at(e))
        }}
        onPointerMove={(e) => { if (live.current) draw([...live.current, ...at(e)]) }}
        onPointerUp={end} onPointerCancel={end}>
        {[...strokes, ...(current ? [current] : [])].map((s, i) => (
          // Un tocco solo è un punto: si ripete la coppia perché si veda.
          <polyline key={i} points={points(s.length === 2 ? [...s, ...s] : s)} />
        ))}
      </svg>
      <div className="row">
        <button type="button" disabled={!strokes.length} onClick={() => onChange(strokes.slice(0, -1))}>{t(lang, 'undo')}</button>
      </div>
    </>
  )
}
