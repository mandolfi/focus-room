import { useEffect, useState } from 'react'

/** L'ora attuale, aggiornata ogni tanto e quando la scheda torna in vista. */
export function useNow(every = 30_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const check = () => setNow(Date.now())
    const id = setInterval(check, every)
    document.addEventListener('visibilitychange', check)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', check) }
  }, [every])
  return now
}
