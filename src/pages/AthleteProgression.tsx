import { useState } from 'react'
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom'
import { useAthlete } from '../athletes/api'
import { MAX_SESSIONS, useExerciseSessions, useExerciseSummaries } from '../athletes/progression'
import { useReferences } from '../athletes/references'
import { useAuth } from '../auth/context'
import type { Membership } from '../auth/membership'
import { ProgressionChart } from '../components/ProgressionChart'
import { ReferenceCheck } from '../components/ReferenceCheck'
import { PERIODS, availableMetrics, inPeriod, mixedBasis, type MetricKey, type PeriodKey, type SessionMetric } from '../domain/progression'
import type { Reference } from '../domain/reference'
import { oneRmHistory, proposeReference } from '../domain/referenceCheck'
import { fmt } from '../domain/review'
import { parseISO } from '../lib/week'

const dateOf = (iso: string): string => new Date(iso).toLocaleDateString('fr-FR')

function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="space-y-2">
      <p>La progression n’a pas pu être chargée : {message}</p>
      <button type="button" onClick={onRetry} className="rounded border bg-white px-3 py-1 text-sm">Réessayer</button>
    </div>
  )
}

function Progression({ athleteId, sessions: all, references }: { athleteId: string; sessions: SessionMetric[]; references: Reference[] }) {
  const [period, setPeriod] = useState<PeriodKey>('all')
  const sessions = inPeriod(all, period)
  const [chosen, setChosen] = useState<MetricKey | null>(null)
  const metrics = availableMetrics(all)
  const metric = metrics.find((m) => m.key === chosen) ?? metrics[0]
  const points = metric
    ? sessions.flatMap((s) => {
        const value = metric.of(s)
        if (value === null) return []
        const e = metric.key === 'e1rm' ? s.e1rm : null
        return [{
          id: s.assignmentId, at: Date.parse(s.performedAt), value, hollow: e?.lowReliability ?? false,
          detail: e ? `${fmt(e.loadKg)} kg × ${e.reps}` : undefined,
        }]
      }).reverse()
    : []
  const mixed = mixedBasis(sessions)
  // Référence comparable seulement si les charges sont saisies dans la base de l'exercice.
  const comparable = metric?.key === 'e1rm' && !mixed && sessions.every((s) => s.maxLoadKg === null || s.loadBasis === s.exerciseBasis)
  const steps = comparable ? [...references].reverse().map((r) => ({ at: parseISO(r.measured_on).setHours(0), value: r.value })) : []
  const perHand = sessions.some((s) => s.loadBasis === 'per_hand')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        {metric && (
          <label className="flex items-center gap-2">
            Mesure
            <select value={metric.key} onChange={(e) => setChosen(e.target.value as MetricKey)} className="rounded border bg-white px-2 py-1">
              {metrics.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
          </label>
        )}
        <label className="flex items-center gap-2">
          Période
          <select value={period} onChange={(e) => setPeriod(e.target.value as PeriodKey)} className="rounded border bg-white px-2 py-1">
            {PERIODS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
          </select>
        </label>
      </div>
      {sessions.length === 0 && <p className="text-slate-500">Aucune séance sur cette période.</p>}
      {metric && points.length > 0 && (
        <section aria-label="Courbe" className="space-y-3 rounded-lg border bg-white p-4">
          <h2 className="text-sm font-medium">{metric.label}, en {metric.unit}</h2>
          <ProgressionChart points={points} steps={steps} label={metric.label} unit={metric.unit} />
          <p className="text-xs text-slate-500">
            {metric.key === 'e1rm' && 'Formule d’Epley, meilleure série de travail de la séance. Une baisse peut venir d’une séance volontairement légère. '}
            {steps.length > 0 && 'Trait plein : e1RM. Pointillés : 1RM de référence en vigueur à chaque date. '}
            {points.some((p) => p.hollow) && 'Point creux : fiabilité faible (plus de 10 répétitions). '}
            L’axe vertical ne commence pas à zéro.
          </p>
        </section>
      )}
      {mixed ? (
        <p role="note" className="rounded border p-3 text-sm">
          Les charges ont été saisies tantôt au total, tantôt par haltère : e1RM et charges ne sont pas comparables d’une séance à l’autre.
        </p>
      ) : perHand && <p className="text-sm text-slate-600">Charges et e1RM : kg par haltère. Tonnage : deux haltères comptés.</p>}
      {sessions.some((s) => s.bodyweight) && (
        <p className="text-sm text-slate-600">Exercice au poids du corps : la charge saisie est un lest ou une assistance, donc ni e1RM ni tonnage.</p>
      )}

      {sessions.length > 0 && <div className="overflow-x-auto rounded-lg border bg-white p-3">
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <thead>
            <tr className="text-left font-mono text-xs uppercase text-slate-500">
              <th className="py-1 pr-3">Date</th>
              <th className="py-1 pr-3">e1RM (estimé)</th>
              <th className="py-1 pr-3">Charge max</th>
              <th className="py-1 pr-3">Séries</th>
              <th className="py-1 pr-3">Rép. (max)</th>
              <th className="py-1 pr-3">Tonnage</th>
              <th className="py-1" aria-label="Séance" />
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.assignmentId} className="border-t align-top">
                <td className="py-2 pr-3">{dateOf(s.performedAt)}</td>
                <td className="py-2 pr-3">
                  {s.e1rm ? (
                    <>
                      <span className="font-semibold">{fmt(s.e1rm.kg)} kg</span>
                      <span className="block text-xs text-slate-500">{fmt(s.e1rm.loadKg)} kg × {s.e1rm.reps}{s.e1rm.lowReliability ? ' · fiabilité faible' : ''}</span>
                    </>
                  ) : '—'}
                </td>
                <td className="py-2 pr-3">{s.maxLoadKg === null ? '—' : `${fmt(s.maxLoadKg)} kg`}</td>
                <td className="py-2 pr-3">{s.workingSets}</td>
                <td className="py-2 pr-3">{s.totalReps}{s.maxReps === null ? '' : ` (${s.maxReps})`}</td>
                <td className="py-2 pr-3">
                  {s.tonnageKg === null ? '—' : `${fmt(s.tonnageKg)} kg`}
                  {s.tonnageKg !== null && s.tonnageSets < s.workingSets && (
                    <span className="block text-xs text-slate-500">sur {s.tonnageSets} des {s.workingSets} séries</span>
                  )}
                </td>
                <td className="py-2"><Link to={`/athletes/${athleteId}/liens/${s.assignmentId}`} className="underline">Réalisé</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
      <p className="text-xs text-slate-500">
        Séries de travail en force et en puissance, échauffement exclu. Valeurs brutes, à interpréter.
        {all.length >= MAX_SESSIONS && ` Les ${MAX_SESSIONS} séances les plus récentes sont affichées.`}
      </p>
    </div>
  )
}

export default function AthleteProgression() {
  const { id } = useParams()
  const membership = useOutletContext<Membership>()
  const userId = useAuth().session?.user.id
  const [params] = useSearchParams()
  const exerciseId = params.get('exercice')
  const athlete = useAthlete(id)
  const list = useExerciseSummaries(id, !exerciseId)
  const sessions = useExerciseSessions(id, exerciseId)

  const refs = useReferences(id ?? '')

  if (athlete.isPending) return <p className="text-slate-500">Chargement…</p>
  if (athlete.isError) return <p role="alert" className="text-red-600">Erreur : {athlete.error.message}</p>
  if (!athlete.data) {
    return (
      <div className="space-y-2">
        <p>Athlète introuvable ou accès refusé.</p>
        <Link to="/athletes" className="underline">Retour à la liste</Link>
      </div>
    )
  }
  const a = athlete.data
  const base = `/athletes/${a.id}/progression`

  if (exerciseId) {
    const label = sessions.data?.find((s) => s.exerciseLabel)?.exerciseLabel
    const canManage = membership.role === 'admin' || (membership.role === 'coach' && a.coach_id === userId)
    const history = oneRmHistory(refs.data ?? [], exerciseId)
    return (
      <div className="space-y-4">
        <Link to={base} className="text-sm text-slate-500 underline">← Progression de {a.full_name}</Link>
        <h1 className="font-display text-3xl font-bold tracking-tight">{label ?? 'Exercice'}</h1>
        {sessions.isPending ? <p role="status" className="text-slate-500">Chargement…</p>
          : sessions.isError ? <LoadError message={sessions.error.message} onRetry={() => void sessions.refetch()} />
          : sessions.data.length === 0 ? <p className="text-slate-500">Aucune série de travail saisie pour cet exercice.</p>
          : (
            <>
              {refs.isError
                ? <LoadError message={refs.error.message} onRetry={() => void refs.refetch()} />
                : refs.data && sessions.data.some((s) => s.e1rm) && (
                  <ReferenceCheck key={`${exerciseId}:${history[0]?.id ?? ''}`} athleteId={a.id} organizationId={a.organization_id}
                    exerciseId={exerciseId} current={history[0]} proposal={proposeReference(sessions.data, history[0])}
                    perHand={sessions.data.some((s) => s.exerciseBasis === 'per_hand')} canManage={canManage} />
                )}
              <Progression key={exerciseId} athleteId={a.id} sessions={sessions.data} references={history} />
            </>
          )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Link to={`/athletes/${a.id}`} className="text-sm text-slate-500 underline">← {a.full_name}</Link>
      <h1 className="font-display text-3xl font-bold tracking-tight">Progression de {a.full_name}</h1>
      {list.isPending ? <p role="status" className="text-slate-500">Chargement…</p>
        : list.isError ? <LoadError message={list.error.message} onRetry={() => void list.refetch()} />
        : list.data.length === 0 ? <p className="text-slate-500">Aucune série de force ou de puissance saisie pour l’instant.</p>
        : (
          <ul className="divide-y rounded-lg border bg-white">
            {list.data.map((e) => (
              <li key={e.exerciseId}>
                <Link to={`${base}?exercice=${e.exerciseId}`} className="flex flex-wrap items-baseline justify-between gap-2 p-3 text-sm hover:bg-slate-50">
                  <span className="font-medium">{e.label}</span>
                  <span className="text-slate-500">{e.sessions} séance{e.sessions > 1 ? 's' : ''} · dernière le {dateOf(e.lastPerformedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}
