import { useEffect, useState } from 'react'
import { convert, CURRENCIES, shiftZone, UNITS, ZONES, type UnitKind } from '../domain/convert'
import { timeKey } from '../domain/dates'
import { useNow } from '../hooks/useNow'
import { t, type Lang } from '../i18n/t'

type Kind = UnitKind | 'currency' | 'zone'
const KINDS: Kind[] = ['length', 'weight', 'volume', 'temperature', 'currency', 'zone']
const START: Record<Kind, [string, string]> = {
  length: ['km', 'mi'], weight: ['kg', 'lb'], volume: ['l', 'gal'], temperature: ['C', 'F'], currency: ['EUR', 'USD'], zone: ['Europe/Rome', 'America/New_York'],
}

export function Converter({ lang }: { lang: Lang }) {
  const now = useNow()
  const [kind, setKind] = useState<Kind>('length')
  const [[from, to], setPair] = useState(START.length)
  const [value, setValue] = useState('1')
  const [time, setTime] = useState(() => timeKey(Date.now()))
  const [rate, setRate] = useState<{ pair: string; value: number | null } | null>(null)
  const pair = `${from}-${to}`

  // I cambi si chiedono solo quando si convertono valute.
  useEffect(() => {
    if (kind !== 'currency' || from === to) return
    const controller = new AbortController()
    fetch(`https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((body) => setRate({ pair, value: Number(body.rates?.[to]) || null }))
      .catch(() => { if (!controller.signal.aborted) setRate({ pair, value: null }) })
    return () => controller.abort()
  }, [kind, from, to, pair])

  const options = kind === 'currency' ? CURRENCIES : kind === 'zone' ? ZONES : Object.keys(UNITS[kind])
  const number = Number(value.replace(',', '.'))
  const format = (n: number) => n.toLocaleString(lang, { maximumFractionDigits: 3 })
  let result = '—'
  if (kind === 'zone') result = shiftZone(time, from, to, now) || '—'
  else if (kind === 'currency') {
    const factor = from === to ? 1 : rate?.pair === pair ? rate.value : undefined
    result = factor === undefined ? '…' : factor === null ? t(lang, 'ratesFailed') : `${format(number * factor)} ${to}`
  } else if (Number.isFinite(number)) result = `${format(convert(kind, number, from, to))} ${to}`

  const select = (label: 'unitFrom' | 'unitTo', current: string, change: (v: string) => void) => (
    <select aria-label={t(lang, label)} value={current} onChange={(e) => change(e.target.value)}>
      {options.map((o) => <option key={o} value={o}>{o.split('/').at(-1)!.replace('_', ' ')}</option>)}
    </select>
  )
  return (
    <div className="converter">
      <select aria-label={t(lang, 'whatToConvert')} value={kind} onChange={(e) => { const k = e.target.value as Kind; setKind(k); setPair(START[k]) }}>
        {KINDS.map((k) => <option key={k} value={k}>{t(lang, k === 'volume' ? 'liquids' : k)}</option>)}
      </select>
      <div className="row">
        {kind === 'zone'
          ? <input type="time" aria-label={t(lang, 'alarmTime')} value={time} onChange={(e) => setTime(e.target.value)} />
          : <input inputMode="decimal" aria-label={t(lang, 'value')} value={value} onChange={(e) => setValue(e.target.value)} />}
        {select('unitFrom', from, (v) => setPair([v, to]))}
        {select('unitTo', to, (v) => setPair([from, v]))}
      </div>
      <output>{result}</output>
    </div>
  )
}
