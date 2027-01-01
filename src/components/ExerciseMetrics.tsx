import { Link } from 'react-router-dom'
import { useSetMetrics } from '../athletes/review'
import { summarizeByExercise } from '../domain/metrics'
import { fmt } from '../domain/review'
import type { Snapshot } from '../domain/snapshot'

/** Bilan chiffré de la séance, par exercice. Valeurs brutes : ni total entre exercices, ni score. */
export function ExerciseMetrics({ athleteId, assignmentId, snapshot }: { athleteId: string; assignmentId: string; snapshot: Snapshot }) {
  const q = useSetMetrics(assignmentId)
  if (q.isPending) return <p role="status" className="text-sm text-slate-500">Calcul du bilan…</p>
  if (q.isError) {
    return (
      <div role="alert" className="space-y-2 text-sm">
        <p>Le bilan par exercice n’a pas pu être chargé : {q.error.message}</p>
        <button type="button" onClick={() => void q.refetch()} className="rounded border px-3 py-1">Réessayer</button>
      </div>
    )
  }
  const rows = summarizeByExercise(snapshot.blocks.flatMap((b) => b.lines), q.data)
  if (rows.length === 0) return null
  return (
    <section aria-labelledby="bilan" className="space-y-2">
      <h2 id="bilan" className="font-mono text-xs uppercase tracking-wide text-slate-500">Bilan par exercice</h2>
      <div className="overflow-x-auto rounded-lg border bg-white p-3">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead>
            <tr className="text-left font-mono text-xs uppercase text-slate-500">
              <th className="py-1 pr-3">Exercice</th>
              <th className="py-1 pr-3">Séries de travail</th>
              <th className="py-1 pr-3">Rép.</th>
              <th className="py-1 pr-3">e1RM (estimé)</th>
              <th className="py-1">Tonnage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.key} className="border-t align-top">
                <td className="py-2 pr-3 font-medium">
                  {s.exerciseId
                    ? <Link to={`/athletes/${athleteId}/progression?exercice=${s.exerciseId}`} className="underline">{s.label}</Link>
                    : s.label}
                </td>
                <td className="py-2 pr-3">{s.workingSets}</td>
                <td className="py-2 pr-3">{s.reps}</td>
                <td className="py-2 pr-3">
                  {s.best ? (
                    <>
                      <span className="font-semibold">{fmt(s.best.kg)} kg</span>
                      <span className="block text-xs text-slate-500">
                        {fmt(s.best.loadKg)} kg × {s.best.reps}{s.best.lowReliability ? ' · fiabilité faible (plus de 10 rép.)' : ''}
                      </span>
                    </>
                  ) : '—'}
                </td>
                <td className="py-2">
                  {s.tonnageKg !== null ? (
                    <>
                      {fmt(s.tonnageKg)} kg
                      {s.tonnageSets < s.workingSets && (
                        <span className="block text-xs text-slate-500">sur {s.tonnageSets} des {s.workingSets} séries</span>
                      )}
                    </>
                  ) : s.bodyweight ? <span className="text-slate-500">poids du corps</span> : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        Échauffement exclu. e1RM : formule d’Epley, meilleure série de travail en force ; sous-estimé si la série est loin de l’échec.
        Tonnage : deux haltères et deux côtés comptés.
      </p>
    </section>
  )
}
