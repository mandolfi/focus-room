import { useEffect, useRef, type ReactNode } from 'react'

/** Un menu che resta aperto mentre si sceglie, e si chiude con Esc o cliccando fuori. */
export function Menu({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const close = () => { if (ref.current) ref.current.open = false }
    const outside = (e: Event) => { if (!ref.current?.contains(e.target as Node)) close() }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [])
  return (
    <details ref={ref} className="menu">
      <summary>{label}</summary>
      <div className="menu-list">{children}</div>
    </details>
  )
}
