// Éléments du programme guidé.
import { Minus, Plus } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import type { Field } from '../fields'
import { duration, type Item, type View } from './model'

export const PRIMARY = 'rounded bg-accent font-semibold text-accent-fg disabled:opacity-60'
export const SECONDARY = 'rounded border border-slate-400 text-slate-800'

export function Heading({ view, title: Title, children }: { view: View; title: 'h1' | 'h2'; children?: ReactNode }) {
  const meta = [view.day, view.minutes ? `${view.minutes} min prévues` : null].filter(Boolean).join(' · ')
  return (
    <header className="space-y-1">
      <Title className="font-display text-3xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere]">{view.title}</Title>
      {meta && <p className="text-slate-600 first-letter:uppercase">{meta}</p>}
      {children}
    </header>
  )
}

export function Facts({ item }: { item: Item }) {
  if (item.facts.length === 0) return null
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-2">
      {item.facts.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="text-xs text-slate-500">{f.label}</dt>
          <dd className="text-sm font-medium">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Quantité et charge sur une ligne : l'information la plus cherchée. */
export function Dose({ item, className = '' }: { item: Item; className?: string }) {
  if (!item.dose && !item.load) return null
  return (
    <p className={`font-medium tabular-nums ${className}`}>
      {item.dose}{item.dose && item.load && <span className="text-slate-500"> · </span>}{item.load}
    </p>
  )
}

export function Stepper({ field, value, onChange, by, disabled }: { field: Field; value: string; onChange: (v: string) => void; by: number; disabled: boolean }) {
  const n = Number(value.replace(',', '.')), move = (d: number) => onChange(String(Math.max(0, Math.round(((Number.isFinite(n) ? n : 0) + d) * 100) / 100)))
  const name = `${field.label}${field.unit ? ` (${field.unit})` : ''}`
  const button = 'flex h-14 w-11 flex-none items-center justify-center text-slate-700'
  return (
    <div className="space-y-1">
      <span className="text-sm text-slate-600">{name}</span>
      <div className="flex rounded border border-slate-400 bg-white">
        <button type="button" disabled={disabled} className={button} onClick={() => move(-by)} aria-label={`Diminuer : ${name}`}><Minus size={20} aria-hidden /></button>
        <input disabled={disabled} inputMode="decimal" aria-label={name} value={value} onChange={(e) => onChange(e.target.value)} className="h-14 w-full min-w-0 bg-transparent text-center text-2xl font-semibold tabular-nums" />
        <button type="button" disabled={disabled} className={button} onClick={() => move(by)} aria-label={`Augmenter : ${name}`}><Plus size={20} aria-hidden /></button>
      </div>
    </div>
  )
}

const clockText = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const leftOf = (end: number) => Math.max(0, Math.ceil((end - Date.now()) / 1000))
/** Secondes restantes, recalculées sur l'heure de fin : exactes même si l'écran a été masqué. */
function useLeft(end: number): number {
  const [left, setLeft] = useState(() => leftOf(end))
  useEffect(() => {
    const tick = () => { const s = leftOf(end); setLeft(s); if (s === 0) window.clearInterval(id) }
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [end])
  return left
}

export type RestTimer = { end: number; seconds: number }

export function Rest({ rest, onEnd }: { rest: RestTimer; onEnd: () => void }) {
  const left = useLeft(rest.end)
  return (
    <div className="flex items-center justify-between gap-3 rounded bg-slate-200 py-1 pl-3 pr-1 text-sm">
      <p role="timer">{left > 0 ? <>Repos : <span className="font-semibold tabular-nums">{clockText(left)}</span> sur {duration(rest.seconds)}</> : 'Repos terminé'}</p>
      <button type="button" onClick={onEnd} className="h-11 px-3 font-medium underline underline-offset-4">{left > 0 ? 'Passer' : 'Fermer'}</button>
    </div>
  )
}

/** Rappel du repos en tête de la vue agrandie : le décompte continue pendant la lecture. */
export function RestClock({ rest }: { rest: RestTimer }) {
  const left = useLeft(rest.end)
  return <p role="timer" className="rounded bg-slate-200 px-2 py-1 text-sm tabular-nums">{left > 0 ? <>Repos <span className="font-semibold">{clockText(left)}</span></> : 'Repos terminé'}</p>
}
