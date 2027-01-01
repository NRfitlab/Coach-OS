import { useState } from 'react'
import type { Session } from './api'
import { PRIMARY } from './guide/parts'
import { queueFinal, type Final } from './offline'

const RPE_OPTIONS = Array.from({ length: 19 }, (_, i) => 1 + i * 0.5)

/** Fin de séance : RPE obligatoire, commentaire. `token` à `null` : aperçu, rien ne s'enregistre. */
export default function FinalPanel({ token, assignment, hasSets, pendingFinal, onQueued }: {
  token: string | null
  assignment: Session['assignment'] | null
  hasSets: boolean
  pendingFinal: Final | undefined
  onQueued: () => void
}) {
  const done = assignment?.status === 'completed' || pendingFinal?.complete === true
  const [rpe, setRpe] = useState(() => {
    const v = pendingFinal?.sessionRpe ?? assignment?.sessionRpe
    return v !== null && v !== undefined ? String(v) : ''
  })
  const [comment, setComment] = useState(() => pendingFinal?.comment ?? assignment?.comment ?? '')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function submit() {
    if (token === null) return
    if (rpe === '') return setError('Indiquez le RPE de la séance.')
    if (!hasSets) return setError('Validez au moins une série avant de terminer.')
    setError(null)
    queueFinal(token, { sessionRpe: Number(rpe), comment: comment.trim() === '' ? null : comment.trim(), complete: assignment?.status !== 'completed' })
    setSubmitted(true)
    onQueued()
  }

  const field = 'w-full rounded border border-slate-400 bg-white px-2 text-base text-slate-900'
  return (
    <section className="space-y-3 border-t border-slate-400 pt-5">
      <h2 className="text-lg font-semibold">{done ? 'Séance terminée' : 'Terminer la séance'}</h2>
      <fieldset disabled={token === null} className="space-y-3">
        <label className="block text-sm text-slate-600">
          <span className="block pb-2">RPE de la séance (1 à 10)</span>
          <select className={`h-11 ${field}`} value={rpe} onChange={(e) => setRpe(e.target.value)}>
            <option value="">Choisir</option>
            {RPE_OPTIONS.map((v) => <option key={v} value={String(v)}>{String(v).replace('.', ',')}</option>)}
          </select>
        </label>
        <label className="block text-sm text-slate-600">
          <span className="block pb-2">Commentaire pour le coach</span>
          <textarea className={`min-h-20 py-2 ${field}`} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="button" onClick={submit} className={`h-12 w-full ${PRIMARY}`}>{done ? 'Mettre à jour' : 'Terminer la séance'}</button>
      </fieldset>
      {pendingFinal
        ? <p className="text-sm text-amber-800">Enregistré sur ce téléphone, envoi en attente.</p>
        : submitted && !error && <p role="status" className="text-sm text-green-800">Enregistré.</p>}
    </section>
  )
}
