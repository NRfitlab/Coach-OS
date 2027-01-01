import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAthlete } from '../athletes/api'
import { messageOf } from '../lib/utils'
import { PeriodPicker, lastWeeks, periodError } from '../report/PeriodPicker'
import { ReportDocument } from '../report/ReportDocument'
import { useReport } from '../report/data'
import { downloadReport } from '../report/download'
import { loadPoses, type Poses } from '../report/poses'

const NO_POSES: Poses = new Map()

export default function AthleteReport() {
  const { id } = useParams()
  const [period, setPeriod] = useState(() => lastWeeks(9))
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const athlete = useAthlete(id)
  const valid = periodError(period) === null
  const report = useReport(athlete.data, period.from, period.to, valid)
  const model = report.data
  const poses = useQuery({
    queryKey: ['report-poses', ...(model?.movements.map((m) => m.name) ?? [])],
    enabled: !!model, staleTime: Infinity, queryFn: () => loadPoses(model!),
  })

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

  const download = async () => {
    if (!model) return
    setBusy(true); setFailure(null)
    try {
      await downloadReport(model)
    } catch (e) {
      setFailure(messageOf(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <Link to={`/athletes/${athlete.data.id}`} className="text-sm text-slate-500 underline">← {athlete.data.full_name}</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PeriodPicker value={period} onChange={setPeriod} disabled={busy} />
        <button type="button" disabled={!model || !valid || busy} onClick={() => void download()} className="rounded bg-accent px-4 py-2 text-sm font-semibold text-accent-fg disabled:opacity-50">
          {busy ? 'Création du PDF…' : 'Télécharger le PDF'}
        </button>
      </div>
      {failure && <p role="alert" className="text-sm text-red-600">PDF non créé : {failure}</p>}
      {!valid ? null
        : report.isPending ? <p role="status" className="text-slate-500">Chargement du rapport…</p>
        : report.isError ? (
          <div role="alert" className="space-y-2">
            <p>Le rapport n’a pas pu être chargé : {messageOf(report.error)}</p>
            <button type="button" onClick={() => void report.refetch()} className="rounded border bg-white px-3 py-1 text-sm">Réessayer</button>
          </div>
        )
        : <div className="max-w-[1200px] overflow-hidden rounded-lg border"><ReportDocument model={report.data} poses={poses.data ?? NO_POSES} /></div>}
    </div>
  )
}
