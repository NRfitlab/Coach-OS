import { Dumbbell, Maximize2 } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import type { Sheet, SheetsState } from '../domain/exerciseSheet'
import { ExerciseAnimation } from '../exercise-animations'
import ExerciseSheet from './ExerciseSheet'

/** Geste d'un exercice dans une séance. Un clic l'ouvre en grand avec sa fiche. La place est réservée d'emblée (4:5). */
export default function ExerciseMedia({ exercise, label, sheet, state, onRetry, clock, className = '' }: {
  /** Nom anglais (`exercises.name`), figé dans le snapshot de la séance : il désigne l'animation. */
  exercise: string | null
  label: string
  sheet: Sheet | null | undefined
  state?: SheetsState
  onRetry?: () => void
  clock?: ReactNode
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const none = (
    <div data-exercise-substitute className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded bg-slate-200 p-2 text-center text-xs text-slate-600">
      <Dumbbell size={24} aria-hidden />
      Démonstration non disponible
    </div>
  )
  return (
    <div className={`relative ${className}`}>
      {exercise ? <ExerciseAnimation exercise={exercise} fallback={none} /> : none}
      <button
        type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`Agrandir le geste et lire la fiche : ${label}`}
        className="group absolute inset-0 cursor-zoom-in rounded border border-transparent hover:border-accent focus-visible:-outline-offset-2"
      >
        <span aria-hidden className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded bg-[#000000a6] text-[#ffffff] group-hover:bg-accent group-hover:text-accent-fg"><Maximize2 size={15} /></span>
      </button>
      {open && <ExerciseSheet exercise={exercise} label={label} sheet={sheet} state={state} onRetry={onRetry} clock={clock} onClose={close} />}
    </div>
  )
}
