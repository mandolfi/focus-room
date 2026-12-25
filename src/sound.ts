let ctx: AudioContext | null = null

/** Da chiamare dentro un clic: i browser lasciano suonare solo un contesto "sbloccato" dall'utente. */
export function unlock() {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
  } catch { /* browser senza Web Audio: restano gli avvisi a schermo */ }
}

export function beep() {
  unlock()
  // Se è ancora bloccato, i bip finirebbero in coda e suonerebbero tutti insieme allo sblocco.
  if (!ctx || ctx.state !== 'running') return
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.15, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
  const osc = ctx.createOscillator()
  osc.frequency.value = 660
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + 1.2)
}

export const askToNotify = () => {
  if (globalThis.Notification?.permission === 'default') void Notification.requestPermission()
}

export function notify(body: string) {
  if (globalThis.Notification?.permission !== 'granted') return
  try { new Notification('Focus Room', { body }) } catch { /* non supportata */ }
}
