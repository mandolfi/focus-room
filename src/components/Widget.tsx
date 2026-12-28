import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { clamp, type Box } from '../domain/layout'

// L'ultimo toccato (o appena aperto) sta davanti.
let top = 0
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

interface Props {
  id: string
  title: string
  closeLabel: string
  moveLabel?: string
  box: Box
  onMove: (x: number, y: number) => void
  onClose?: () => void
  className?: string
  children: ReactNode
}

export function Widget({ id, title, closeLabel, moveLabel = '', box, onMove, onClose, className = '', children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const [z, setZ] = useState(() => ++top)
  const front = () => { if (z !== top) setZ(++top) }

  const move = (x: number, y: number) => {
    const el = ref.current!
    const fit = clamp(
      { ...box, x, y },
      { w: el.offsetWidth, h: el.offsetHeight },
      { w: window.innerWidth, h: window.innerHeight },
    )
    // Sotto la barra in alto l'intestazione non si potrebbe più afferrare.
    const top = document.querySelector('.bar')?.getBoundingClientRect().bottom ?? 0
    const next = { ...fit, y: Math.max(fit.y, top) }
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

  const nudge = (e: KeyboardEvent) => {
    const arrow = ARROWS[e.key]
    if (!arrow || e.target !== e.currentTarget || window.innerWidth < 768) return
    e.preventDefault()
    const step = e.shiftKey ? 40 : 10
    move(box.x + arrow[0] * step, box.y + arrow[1] * step)
  }

  return (
    <section ref={ref} id={`widget-${id}`} aria-label={title} className={`widget ${className}`} style={{ left: box.x, top: box.y, zIndex: z }}
      onPointerDownCapture={front} onFocusCapture={front}>
      <header
        className="widget-bar"
        tabIndex={0}
        role="group"
        aria-label={`${title}: ${moveLabel}`}
        aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
        onKeyDown={nudge}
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
