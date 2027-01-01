import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import {
  EQUIPMENT_LABEL,
  EXERCISE_LEVEL_LABEL,
  MOVEMENT_LABEL,
  MUSCLE_LABEL,
  TECHNIQUE_LABEL,
  ZONE_LABEL,
  labelOf,
} from '../domain/exerciseLabels'
import type { Sheet, SheetsState } from '../domain/exerciseSheet'
import { ExerciseAnimation } from '../exercise-animations'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-1">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function ItemList({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const className = `${ordered ? 'list-decimal' : 'list-disc'} space-y-1 pl-5 text-slate-700`
  const rows = items.map((s, i) => <li key={i}>{s}</li>)
  return ordered ? <ol className={className}>{rows}</ol> : <ul className={className}>{rows}</ul>
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-700">{children}</span>
}

/**
 * Geste en grand et fiche de l'exercice : la seule vue agrandie de l'application (bibliothèque, builder, aperçu, page du client).
 * Fermeture : bouton, clic à l'extérieur, Échap. Elle s'affiche par-dessus l'écran sans le démonter : rien n'y est perdu.
 */
export default function ExerciseSheet({ exercise, label, sheet, state = 'ready', onRetry, clock, children, onClose }: {
  /** Nom anglais (`exercises.name`) : il désigne l'animation. */
  exercise: string | null
  label: string
  /** `undefined` : l'exercice n'a pas de fiche. `null` : fiche illisible. */
  sheet: Sheet | null | undefined
  state?: SheetsState
  onRetry?: () => void
  /** Temps de repos restant, toujours visible en tête. */
  clock?: ReactNode
  /** Encart du coach (validation de la fiche). */
  children?: ReactNode
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null), outside = useRef(false), origin = useRef<Element | null>(null), title = useId()

  useEffect(() => {
    const dialog = ref.current
    origin.current ??= document.activeElement
    if (dialog && !dialog.open) dialog.showModal()
    return () => { if (origin.current instanceof HTMLElement) origin.current.focus({ preventScroll: true }) }
  }, [])
  // Bouton « retour » du téléphone : la page change derrière, la fiche ne doit pas rester ouverte.
  useEffect(() => {
    window.addEventListener('popstate', onClose)
    return () => window.removeEventListener('popstate', onClose)
  }, [onClose])

  const muscles = (list: string[]) => list.map((m) => labelOf(MUSCLE_LABEL, m)).join(', ')
  const chips = sheet
    ? [
        sheet.movement_slug && labelOf(MOVEMENT_LABEL, sheet.movement_slug),
        sheet.level && labelOf(EXERCISE_LEVEL_LABEL, sheet.level),
        sheet.technique && labelOf(TECHNIQUE_LABEL, sheet.technique),
        sheet.unilateral && 'Un côté à la fois',
        ...sheet.body_zones.map((z) => labelOf(ZONE_LABEL, z)),
      ].filter((c): c is string => !!c)
    : []
  const status = sheet ? 'ready' : state !== 'ready' ? state : sheet === null ? 'error' : 'missing'
  const empty = !!sheet && !sheet.description && sheet.steps.length + sheet.cues.length + sheet.common_mistakes.length === 0

  return (
    <dialog
      ref={ref}
      data-exercise-sheet
      aria-labelledby={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClose={onClose}
      // Un glissement qui fait tourner le geste peut finir dehors : seul un clic commencé dehors ferme.
      onPointerDown={(e) => { outside.current = e.target === ref.current }}
      onClick={(e) => { if (outside.current && e.target === ref.current) onClose() }}
      className="m-auto mb-0 max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-lg border border-slate-300 bg-slate-50 p-0 text-slate-900 backdrop:bg-[#000000b3] open:flex sm:mb-auto sm:w-[calc(100vw-3rem)] sm:max-w-xl sm:rounded-lg lg:max-w-5xl"
    >
      <header className="flex flex-none items-start justify-between gap-3 border-b border-slate-300 py-2 pl-4 pr-2 lg:pl-6">
        <div className="min-w-0 py-1.5">
          <h2 id={title} className="text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{label}</h2>
          {exercise && exercise !== label && <p className="text-sm text-slate-600">{exercise}</p>}
        </div>
        <div className="flex flex-none items-center gap-2">
          {clock}
          <button type="button" onClick={onClose} aria-label="Fermer" title="Fermer" className="flex h-11 w-11 items-center justify-center rounded text-slate-700 hover:bg-slate-200"><X aria-hidden /></button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain lg:flex lg:overflow-hidden">
        {exercise && (
          <div className="flex-none empty:hidden max-lg:mx-auto max-lg:max-w-80 max-lg:px-4 max-lg:pt-4 lg:overflow-y-auto lg:p-6 lg:pr-0">
            <ExerciseAnimation exercise={exercise} className="lg:w-[min(26rem,calc((92dvh-8rem)*0.8))]!" rotatable fallback={null} />
          </div>
        )}
        <div tabIndex={0} role="region" aria-label="Explications" className="min-w-0 flex-1 space-y-4 p-4 lg:overflow-y-auto lg:overscroll-contain lg:p-6">
          {chips.length > 0 && <div className="flex flex-wrap gap-1">{chips.map((c) => <Chip key={c}>{c}</Chip>)}</div>}
          {children}
          {status === 'loading' && <p role="status" className="text-slate-600">Chargement de la fiche…</p>}
          {status === 'error' && (
            <div role="alert" className="space-y-2">
              <p className="text-slate-700">Les explications n’ont pas pu être chargées.</p>
              {onRetry && <button type="button" onClick={onRetry} className="h-11 rounded border border-slate-400 px-4">Réessayer</button>}
            </div>
          )}
          {status === 'missing' && <p className="text-slate-600">Cet exercice n’a pas encore de fiche.</p>}
          {empty && <p className="text-slate-600">Cette fiche n’a pas encore d’explications.</p>}
          {sheet && (
            <>
              {sheet.description && <Section title="Description"><p className="text-slate-700">{sheet.description}</p></Section>}
              {sheet.steps.length > 0 && <Section title="Étapes"><ItemList items={sheet.steps} ordered /></Section>}
              {sheet.cues.length > 0 && <Section title="Consignes"><ItemList items={sheet.cues} /></Section>}
              {sheet.common_mistakes.length > 0 && <Section title="Erreurs fréquentes"><ItemList items={sheet.common_mistakes} /></Section>}
              {(sheet.primary_muscles.length > 0 || sheet.secondary_muscles.length > 0) && (
                <Section title="Muscles">
                  {sheet.primary_muscles.length > 0 && <p className="text-slate-700">Principaux : {muscles(sheet.primary_muscles)}</p>}
                  {sheet.secondary_muscles.length > 0 && <p className="text-slate-700">Secondaires : {muscles(sheet.secondary_muscles)}</p>}
                </Section>
              )}
              {sheet.equipment.length > 0 && <Section title="Matériel"><p className="text-slate-700">{sheet.equipment.map((q) => labelOf(EQUIPMENT_LABEL, q)).join(', ')}</p></Section>}
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}
