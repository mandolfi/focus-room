import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { clamp, type Box, type WidgetId } from '../domain/layout'

interface Props {
  id: WidgetId
  title: string
  closeLabel: string
  box: Box
  onMove: (x: number, y: number) => void
  onClose?: () => void
  className?: string
  children: ReactNode
}

export function Widget({ id, title, closeLabel, box, onMove, onClose, className = '', children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)

  const move = (x: number, y: number) => {
    const el = ref.current!
    const next = clamp(
      { ...box, x, y },
      { w: el.offsetWidth, h: el.offsetHeight },
      { w: window.innerWidth, h: window.innerHeight },
    )
    if (next.x !== box.x || next.y !== box.y) onMove(next.x, next.y)
  }

  // Rimette dentro lo schermo i widget salvati su una finestra più grande.
  useEffect(() => {
    const fit = () => { if (window.innerWidth >= 768) move(box.x, box.y) }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  })

  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('button') || window.innerWidth < 768) return
    drag.current = { dx: e.clientX - box.x, dy: e.clientY - box.y }
    try { e.currentTarget.setPointerCapture?.(e.pointerId) } catch { /* puntatore già rilasciato */ }
  }
  const drop = () => { drag.current = null }

  return (
    <section ref={ref} id={`widget-${id}`} aria-label={title} className={`widget ${className}`} style={{ left: box.x, top: box.y }}>
      <header
        className="widget-bar"
        onPointerDown={down}
        onPointerMove={(e) => { if (drag.current) move(e.clientX - drag.current.dx, e.clientY - drag.current.dy) }}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <h2>{title}</h2>
        {onClose && <button type="button" aria-label={closeLabel} onClick={onClose}>×</button>}
      </header>
      <div className="widget-body">{children}</div>
    </section>
  )
}
