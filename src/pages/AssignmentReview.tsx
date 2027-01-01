import { Link, useParams } from 'react-router-dom'
import { useAthlete } from '../athletes/api'
import { useAssignmentReview } from '../athletes/review'
import { ExerciseMetrics } from '../components/ExerciseMetrics'
import { ModeBadge } from '../components/ModeBadge'
import { BLOCK_LABEL } from '../domain/block'
import { describeLine } from '../domain/describe'
import { modeOf } from '../domain/modes'
import {
  diff, fmt, fmtDelta, repsDelta, setsByLine, snapshotRefs, targetOf,
  type DoneSet, type Target,
} from '../domain/review'
import { formatDate } from '../lib/utils'
import { planOf, type Field } from '../session/fields'

const DEFAULT_FIELDS: Field[] = [
  { key: 'reps', label: 'Rép.' },
  { key: 'loadKg', label: 'Charge', unit: 'kg' },
  { key: 'rpe', label: 'RPE' },
]

function valueOf(s: DoneSet, f: Field): string {
  const scale = f.scale ?? 1
  switch (f.key) {
    case 'reps': return s.reps === null ? '—' : fmt(s.reps)
    case 'loadKg': return s.loadKg === null ? '—' : `${fmt(s.loadKg)} kg`
    case 'rpe': return s.rpe === null ? '—' : fmt(s.rpe)
    case 'durationS': return s.durationS === null ? '—' : `${fmt(s.durationS / scale)} ${f.unit ?? 's'}`
    case 'distanceM': return s.distanceM === null ? '—' : `${fmt(s.distanceM)} m`
    case 'note': return s.note ?? '—'
  }
}

/** Écart au prescrit : chiffre neutre, une seule couleur, aucun jugement. */
function deltaOf(s: DoneSet, f: Field, t: Target | null): string | null {
  if (!t) return null
  if (f.key === 'reps') return fmtDelta(repsDelta(s.reps, t))
  if (f.key === 'loadKg') return fmtDelta(diff(s.loadKg, t.loadKg), ' kg')
  if (f.key === 'rpe') return fmtDelta(diff(s.rpe, t.rpe))
  return null
}

export default function AssignmentReview() {
  const { id, assignmentId } = useParams()
  const athlete = useAthlete(id)
  const review = useAssignmentReview(assignmentId)

  if (athlete.isPending || review.isPending) return <p className="text-slate-500">Chargement…</p>
  const failed = athlete.error ?? review.error
  if (failed) return <p role="alert" className="text-red-600">Erreur : {failed.message}</p>
  const r = review.data
  if (!athlete.data || !r || r.athleteId !== athlete.data.id) {
    return (
      <div className="space-y-2">
        <p>Assignation introuvable ou accès refusé.</p>
        <Link to={id ? `/athletes/${id}/liens` : '/athletes'} className="underline">Retour</Link>
      </div>
    )
  }

  const a = athlete.data
  const snap = r.snapshot
  const refs = snapshotRefs(snap)
  const byLine = setsByLine(r.sets)
  let planned = 0
  let done = 0
  for (const b of snap.blocks) {
    for (const l of b.lines) {
      planned += planOf(l.prescription, refs)?.sets ?? 0
      done += byLine.get(l.id)?.length ?? 0
    }
  }

  return (
    <div className="space-y-5">
      <Link to={`/athletes/${a.id}/liens`} className="text-sm text-slate-500 underline">← Liens de {a.full_name}</Link>
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{snap.workout.title}</h1>
        <p className="text-sm text-slate-600">
          {a.full_name}
          {r.scheduledOn ? ` · prévue le ${formatDate(r.scheduledOn)}` : ''}
          {r.completedAt ? ` · terminée le ${new Date(r.completedAt).toLocaleString('fr-FR')}` : ' · non terminée'}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border bg-white p-3">
          <dt className="font-mono text-xs uppercase text-slate-500">Séries</dt>
          <dd className="text-xl font-semibold">{done} / {planned}</dd>
        </div>
        <div className="rounded-lg border bg-white p-3">
          <dt className="font-mono text-xs uppercase text-slate-500">RPE de séance</dt>
          <dd className="text-xl font-semibold">{r.sessionRpe === null ? '—' : fmt(r.sessionRpe)}</dd>
        </div>
        <div className="col-span-2 rounded-lg border bg-white p-3">
          <dt className="font-mono text-xs uppercase text-slate-500">Commentaire de l'athlète</dt>
          <dd className="text-sm">{r.athleteComment || '—'}</dd>
        </div>
      </dl>

      {done > 0 && <ExerciseMetrics athleteId={a.id} assignmentId={r.id} snapshot={snap} />}

      <p className="text-xs text-slate-500">
        Écarts calculés par rapport au prescrit (charges en % recalculées avec la référence figée à l'envoi).
        Valeurs brutes, à interpréter.
      </p>

      {snap.blocks.map((b) => (
        <section key={b.id} className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-wide text-slate-500">{BLOCK_LABEL[b.kind]}</h2>
          {b.lines.map((l) => {
            const plan = planOf(l.prescription, refs)
            const fields = plan?.fields ?? DEFAULT_FIELDS
            const target = targetOf(l.prescription, refs)
            const sets = byLine.get(l.id) ?? []
            return (
              <div key={l.id} className="rounded-lg border bg-white p-3 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="flex items-center gap-2 font-medium">
                    {l.nameFr ?? l.name ?? 'Ligne sans exercice'}
                    <ModeBadge mode={modeOf(l.prescription)} />
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {sets.length} / {plan?.sets ?? '?'} séries
                  </span>
                </div>
                <p className="mt-1 text-slate-600">
                  Prescrit : {describeLine(l.prescription, refs) ?? '—'}
                  {target?.loadEstimated ? ' (charge estimée)' : ''}
                  {l.loadBasis === 'per_hand' ? ' · kg par haltère' : ''}
                </p>
                {sets.length === 0 ? (
                  <p className="mt-2 text-slate-500">Aucune série saisie.</p>
                ) : (
                  <table className="mt-2 w-full border-collapse">
                    <thead>
                      <tr className="text-left font-mono text-xs uppercase text-slate-500">
                        <th className="py-1 pr-3">Série</th>
                        {fields.map((f) => <th key={f.key} className="py-1 pr-3">{f.label}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {sets.map((s) => (
                        <tr key={s.setIndex} className="border-t">
                          <td className="py-1 pr-3">{s.setIndex}</td>
                          {fields.map((f) => {
                            const d = deltaOf(s, f, target)
                            return (
                              <td key={f.key} className="py-1 pr-3">
                                {valueOf(s, f)}
                                {d && <span className="ml-1 rounded bg-accent-soft px-1 font-semibold text-accent">{d}</span>}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
