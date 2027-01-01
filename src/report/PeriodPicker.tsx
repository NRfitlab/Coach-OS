import { addDays, diffDays, isIsoDate, parseISO, toISO } from '../lib/week'
import { MAX_WEEKS } from './model'

export type Range = { from: string; to: string }
const today = (): string => toISO(new Date())
const month = (shift: number): Range => {
  const d = parseISO(today())
  return { from: toISO(new Date(d.getFullYear(), d.getMonth() + shift, 1, 12)), to: toISO(new Date(d.getFullYear(), d.getMonth() + shift + 1, 0, 12)) }
}
export const lastWeeks = (n: number): Range => ({ from: addDays(today(), 1 - n * 7), to: today() })
const PRESETS: [string, () => Range][] = [
  ['9 dernières semaines', () => lastWeeks(9)], ['Mois en cours', () => month(0)], ['Mois dernier', () => month(-1)],
]

export function periodError({ from, to }: Range): string | null {
  if (!isIsoDate(from) || !isIsoDate(to)) return 'Indiquez deux dates.'
  if (from > to) return 'La date de début doit précéder la date de fin.'
  if (diffDays(from, to) >= MAX_WEEKS * 7) return `Période limitée à ${MAX_WEEKS} semaines.`
  return null
}

export function PeriodPicker({ value, onChange, disabled = false }: { value: Range; onChange: (r: Range) => void; disabled?: boolean }) {
  const error = periodError(value)
  const input = 'rounded border bg-white px-2 py-1'
  return (
    <fieldset disabled={disabled} className="space-y-2 text-sm disabled:opacity-60">
      <legend className="sr-only">Période du rapport</legend>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">Du <input type="date" value={value.from} onChange={(e) => onChange({ ...value, from: e.target.value })} className={input} /></label>
        <label className="flex items-center gap-2">au <input type="date" value={value.to} onChange={(e) => onChange({ ...value, to: e.target.value })} className={input} /></label>
        {PRESETS.map(([label, get]) => <button key={label} type="button" onClick={() => onChange(get())} className="rounded border px-3 py-1">{label}</button>)}
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </fieldset>
  )
}
