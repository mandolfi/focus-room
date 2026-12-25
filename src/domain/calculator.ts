export type Op = '+' | '-' | '*' | '/'
export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | Op | '=' | '%' | 'C' | '⌫'
export interface Calc { display: string; stored: number | null; op: Op | null; fresh: boolean }

export const EMPTY: Calc = { display: '0', stored: null, op: null, fresh: true }

const show = (n: number) => (Number.isFinite(n) ? String(Number(n.toPrecision(12))) : 'Error')
const apply = (a: number, op: Op, b: number) => (op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b)

export function press(s: Calc, key: Key): Calc {
  if (key === 'C') return EMPTY
  if (s.display === 'Error') return /\d/.test(key) ? press(EMPTY, key) : EMPTY
  if (/^\d$/.test(key)) {
    const display = s.fresh || s.display === '0' ? key : (s.display + key).slice(0, 15)
    return { ...s, display, fresh: false }
  }
  if (key === '.') {
    if (s.fresh) return { ...s, display: '0.', fresh: false }
    return s.display.includes('.') ? s : { ...s, display: s.display + '.' }
  }
  if (key === '⌫') return s.fresh ? s : { ...s, display: s.display.slice(0, -1).replace(/^-?$/, '0') }
  const value = Number(s.display)
  if (key === '%') {
    // 200 + 10% vale 200 + 20; altrove la percentuale è semplicemente /100.
    const base = s.op === '+' || s.op === '-' ? s.stored! : 1
    return { ...s, display: show((base * value) / 100), fresh: false }
  }
  if (key === '=') {
    if (s.op === null) return { ...s, fresh: true }
    return { display: show(apply(s.stored!, s.op, value)), stored: null, op: null, fresh: true }
  }
  // Un operatore: se si è appena cambiata idea, sostituisce il precedente.
  if (s.op !== null && !s.fresh) {
    const result = show(apply(s.stored!, s.op, value))
    return result === 'Error' ? { ...EMPTY, display: result } : { display: result, stored: Number(result), op: key as Op, fresh: true }
  }
  return { ...s, stored: s.op === null ? value : s.stored, op: key as Op, fresh: true }
}
