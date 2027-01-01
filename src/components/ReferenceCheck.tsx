import { useState } from 'react'
import { useAddReference } from '../athletes/references'
import { METHOD_LABEL, type Reference } from '../domain/reference'
import type { Proposal } from '../domain/referenceCheck'
import { fmt } from '../domain/review'
import { errMsg } from '../lib/errors'
import { formatDate } from '../lib/utils'

/** 1RM de référence face au meilleur e1RM. Rien n'est enregistré sans confirmation du coach. */
export function ReferenceCheck({ athleteId, organizationId, exerciseId, current, proposal, perHand, canManage }: {
  athleteId: string
  organizationId: string
  exerciseId: string
  current: Reference | undefined
  proposal: Proposal | null
  perHand: boolean
  canManage: boolean
}) {
  const add = useAddReference()
  const [confirming, setConfirming] = useState(false)
  const unit = perHand ? 'kg par haltère' : 'kg'

  const save = (p: Proposal) => add.mutate({
    athleteId, organizationId,
    input: {
      kind: 'one_rm', exercise_id: exerciseId, value: p.kg, unit: 'kg', measured_on: p.day,
      method: 'estimated', estimation_formula: 'epley', note: `Série de ${fmt(p.loadKg)} ${unit} × ${p.reps}.`,
    },
  }, { onSuccess: () => setConfirming(false) })

  return (
    <section aria-label="1RM de référence" className="space-y-3 rounded-lg border bg-white p-4 text-sm">
      <p>
        <span className="text-slate-500">1RM de référence : </span>
        {current
          ? <><span className="font-semibold">{fmt(current.value)} {unit}</span> · {METHOD_LABEL[current.method].toLowerCase()} · {formatDate(current.measured_on)}</>
          : 'aucune'}
      </p>
      {proposal && (
        <p>
          <span className="text-slate-500">Meilleur e1RM{current ? ' depuis cette date' : ''} : </span>
          <span className="font-semibold">{fmt(proposal.kg)} {unit}</span> (estimé)
          {current && `, soit +${fmt(proposal.kg - current.value)} kg`} · {fmt(proposal.loadKg)} kg × {proposal.reps} le {formatDate(proposal.day)}
        </p>
      )}
      {proposal && canManage && !confirming && (
        <button type="button" onClick={() => setConfirming(true)} className="rounded border px-3 py-2">Proposer une nouvelle référence</button>
      )}
      {proposal && canManage && confirming && (
        <div className="space-y-2 border-t pt-3">
          <p>
            Ajouter <strong>{fmt(proposal.kg)} {unit}</strong> comme 1RM estimé, daté du {formatDate(proposal.day)} ?
            {current && ' L’ancienne valeur reste dans l’historique.'} Les séances envoyées ne changent pas. Les lignes en % déjà écrites gardent leur ancienne référence, que vous pourrez mettre à jour dans chaque séance.
          </p>
          {add.isError && <p role="alert" className="text-red-600">Référence non enregistrée : {errMsg(add.error)}</p>}
          <div className="flex gap-3">
            <button type="button" disabled={add.isPending} onClick={() => save(proposal)}
              className="rounded bg-accent px-3 py-2 font-semibold text-accent-fg disabled:opacity-50">Ajouter à l’historique</button>
            <button type="button" disabled={add.isPending} onClick={() => setConfirming(false)} className="rounded border px-3 py-2">Annuler</button>
          </div>
        </div>
      )}
    </section>
  )
}
