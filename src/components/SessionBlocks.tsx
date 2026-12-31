import { useState, type ReactNode } from 'react'
import { describeLine } from '../domain/describe'
import { MODE_LABEL, modeOf } from '../domain/modes'
import type { ReferenceValue } from '../domain/prescription'
import type { Snapshot } from '../domain/snapshot'
import type { SetRow } from '../session/api'
import { draftOfSaved, planOf, sameDraft, toSet, type Draft, type Plan } from '../session/fields'
import { queueSet, type RowState } from '../session/offline'
import ExerciseMedia from './ExerciseMedia'

// Contenu d'une séance tel que le client le voit : page du lien (AthleteSession) et aperçu du coach (SessionPreview).

const BLOCK_LABEL: Record<string, string> = {
  warmup: 'Échauffement',
  straight: 'Séries',
  superset: 'Superset',
  circuit: 'Circuit',
  emom: 'EMOM',
  amrap: 'AMRAP',
  interval: 'Intervalles',
  cooldown: 'Retour au calme',
  drills: 'Éducatifs',
  continuous: 'Continu',
  fortime: 'For time',
}

const COLS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' }

function formatDay(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

function SetEditor(props: {
  token: string | null
  lineId: string
  index: number
  plan: Plan
  saved: SetRow | undefined
  rowState: RowState | undefined
  onQueued: () => void
}) {
  const { token, lineId, index, plan, saved, rowState, onQueued } = props
  const [draft, setDraft] = useState<Draft>(() => (saved ? draftOfSaved(saved, plan.fields) : plan.prefill))
  const [localError, setLocalError] = useState<string | null>(null)

  const dirty = !saved || rowState === 'rejected' || !sameDraft(draft, draftOfSaved(saved, plan.fields), plan.fields)

  function submit() {
    if (token === null) return
    const performedAt = saved ? new Date(saved.performedAt).toISOString() : new Date().toISOString()
    const r = toSet(lineId, index, draft, plan.fields, performedAt)
    if (!r.ok) {
      setLocalError(r.error)
      return
    }
    setLocalError(null)
    queueSet(token, r.set)
    onQueued()
  }

  const label = !saved
    ? 'Valider'
    : rowState === 'rejected'
      ? 'Réessayer'
      : dirty
        ? 'Mettre à jour'
        : 'Validée ✓'

  return (
    <div className="space-y-2 rounded-md bg-slate-50 p-2">
      <p className="text-xs font-medium text-slate-500">Série {index}</p>
      <div className={`grid gap-2 ${COLS[Math.min(plan.fields.length, 3)]}`}>
        {plan.fields.map((f) => (
          <label key={f.key} className="flex min-w-0 flex-col gap-1 text-xs text-slate-500">
            {f.label}
            {f.unit ? ` (${f.unit})` : ''}
            <input
              inputMode="decimal"
              className="h-11 w-full rounded-md border bg-white px-2 text-base text-slate-900"
              value={draft[f.key] ?? ''}
              onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
            />
          </label>
        ))}
      </div>
      <button
        type="button"
        onClick={submit}
        disabled={!!saved && !dirty}
        className="h-11 w-full rounded-md bg-slate-900 text-base font-medium text-white disabled:bg-slate-300 disabled:text-slate-600"
      >
        {label}
      </button>
      {rowState === 'pending' && !dirty && <p className="text-xs text-amber-700">À envoyer</p>}
      {rowState === 'rejected' && <p className="text-sm text-red-600">Refusée par le serveur : vérifiez les valeurs.</p>}
      {localError && <p role="alert" className="text-sm text-red-600">{localError}</p>}
    </div>
  )
}

function LineSets(props: {
  token: string | null
  lineId: string
  plan: Plan
  sets: SetRow[]
  states: Record<string, RowState>
  onQueued: () => void
}) {
  const { token, lineId, plan, sets, states, onQueued } = props
  const [extra, setExtra] = useState(0)
  const mine = sets.filter((s) => s.lineId === lineId)
  const maxSaved = mine.reduce((n, s) => Math.max(n, s.setIndex), 0)
  const rows = Math.max(plan.sets + extra, maxSaved)
  return (
    <div className="space-y-2">
      {plan.hint && <p className="text-xs text-slate-500">{plan.hint}</p>}
      {Array.from({ length: rows }, (_, i) => i + 1).map((idx) => (
        <SetEditor
          key={idx}
          token={token}
          lineId={lineId}
          index={idx}
          plan={plan}
          saved={mine.find((s) => s.setIndex === idx)}
          rowState={states[`${lineId}:${idx}`]}
          onQueued={onQueued}
        />
      ))}
      <button
        type="button"
        onClick={() => setExtra(rows - plan.sets + 1)}
        className="h-10 w-full rounded-md border text-sm text-slate-700"
      >
        + série
      </button>
    </div>
  )
}

export function SessionHeader({ snapshot, scheduledOn, title: Title = 'h1', children }: {
  snapshot: Snapshot
  scheduledOn: string | null
  /** L'aperçu s'affiche dans une page qui a déjà son titre principal. */
  title?: 'h1' | 'h2'
  children?: ReactNode
}) {
  const { title, plannedMinutes } = snapshot.workout
  return (
    <header className="space-y-1">
      <Title className="font-display text-3xl font-bold tracking-tight">{title}</Title>
      <p className="text-slate-600">
        {formatDay(scheduledOn ?? snapshot.workout.scheduledOn)}
        {plannedMinutes ? ` · ${plannedMinutes} min prévues` : ''}
      </p>
      {children}
    </header>
  )
}

/** `token` à `null` : aperçu, les champs de saisie sont visibles mais inactifs. */
export function SessionBlocks({ token, snapshot, images, sets, states, onQueued }: {
  token: string | null
  snapshot: Snapshot
  images: Record<string, string[]>
  sets: SetRow[]
  states: Record<string, RowState>
  onQueued: () => void
}) {
  const refs: ReferenceValue[] = snapshot.references.map((r) => ({
    id: r.id,
    value: r.value,
    unit: r.unit ?? '',
    measuredOn: r.measuredOn,
    method: r.method as ReferenceValue['method'],
  }))
  return snapshot.blocks.map((b) => (
    <section key={b.id} className="space-y-2">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        {BLOCK_LABEL[b.kind] ?? b.kind}
      </h2>
      <ul className="space-y-3">
        {b.lines.map((line) => {
          const mode = modeOf(line.prescription)
          const name = line.nameFr ?? line.name ?? MODE_LABEL[mode]
          const text = describeLine(line.prescription, refs)
          const base = planOf(line.prescription, refs)
          const plan = base && line.loadBasis === 'per_hand'
            ? { ...base, fields: base.fields.map((f) => (f.key === 'loadKg' ? { ...f, unit: 'kg par haltère' } : f)) }
            : base
          return (
            <li key={line.id} data-line={line.id} className="space-y-3 rounded-lg border p-3">
              <div className="flex gap-3">
                {/* Récupération et ligne libre : pas d'exercice, donc rien à illustrer. */}
                {line.exerciseId && (
                  <ExerciseMedia
                    exercise={line.name}
                    label={name}
                    image={images[line.exerciseId]?.[0]}
                  />
                )}
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs text-slate-500">{MODE_LABEL[mode]}</p>
                  <p className="font-medium">{name}</p>
                  <p className="text-sm text-slate-600">{text ?? 'Prescription non lisible'}</p>
                </div>
              </div>
              {plan && (
                <fieldset disabled={token === null} className="min-w-0">
                  <LineSets
                    token={token}
                    lineId={line.id}
                    plan={plan}
                    sets={sets}
                    states={states}
                    onQueued={onQueued}
                  />
                </fieldset>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  ))
}
