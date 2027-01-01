import { useUpdateReferences } from '../athletes/builder'
import { outdatedRefs } from '../domain/outdatedRefs'
import type { Reference } from '../domain/reference'
import { fmt } from '../domain/review'
import { errMsg } from '../lib/errors'
import { formatDate } from '../lib/utils'
import type { DetailData } from '../athletes/builder'

const show = (r: Reference): string => `${fmt(r.value)} ${r.unit} (${formatDate(r.measured_on)})`

/** Lignes en % calculées sur une référence ancienne ou absente. Rien ne change sans clic du coach. */
export function OutdatedRefs({ w, refs, names, canEdit }: {
  w: DetailData; refs: Reference[]; names: Map<string, string>; canEdit: boolean
}) {
  const update = useUpdateReferences()
  const lines = outdatedRefs(w, refs)
  if (lines.length === 0) return null
  const fixable = lines.filter((l) => l.to)
  return (
    <section aria-label="Références à vérifier" className="space-y-2 rounded-lg border bg-white p-4 text-sm">
      <p className="font-medium">Charges ou allures en % : références à vérifier</p>
      <ul className="space-y-1 text-slate-600">
        {lines.map((l) => (
          <li key={l.lineId}>
            {(l.exerciseId && names.get(l.exerciseId)) ?? 'Ligne'} : {l.from ? show(l.from) : 'référence introuvable'}
            {l.to ? ` → ${show(l.to)}` : '. Ajoutez une valeur dans l’onglet Références de l’athlète.'}
          </li>
        ))}
      </ul>
      {canEdit && fixable.length > 0 && (
        <button type="button" disabled={update.isPending} className="rounded border px-3 py-2 disabled:opacity-50"
          onClick={() => update.mutate(fixable.map((l) => ({ id: l.lineId, prescription: l.prescription })))}>
          Utiliser les dernières références ({fixable.length} ligne{fixable.length > 1 ? 's' : ''})
        </button>
      )}
      {update.isError && <p role="alert" className="text-red-600">{errMsg(update.error)}</p>}
    </section>
  )
}
