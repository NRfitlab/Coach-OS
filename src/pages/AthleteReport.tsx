import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { useAthlete } from '../athletes/api'
import { useAuth } from '../auth/context'
import type { Membership } from '../auth/membership'
import type { Athlete } from '../domain/athlete'
import { messageOf } from '../lib/utils'
import { PeriodPicker, lastWeeks, periodError } from '../report/PeriodPicker'
import { ReportDocument } from '../report/ReportDocument'
import { TextEditor, type Texts } from '../report/TextEditor'
import { useReport } from '../report/data'
import { downloadReport } from '../report/download'
import { toItems, type NextBlock, type ReportModel } from '../report/model'
import { loadPoses, type Poses } from '../report/poses'

const NO_POSES: Poses = new Map()

/** Rapport d'une période, avec les corrections du coach. Recréé à chaque période : une correction ne passe pas de l'une à l'autre. */
function EditableReport({ athlete, model }: { athlete: Athlete; model: ReportModel }) {
  const membership = useOutletContext<Membership>()
  const userId = useAuth().session?.user.id
  const auto: Texts = { strengths: model.strengths.join('\n'), toImprove: model.toImprove.join('\n') }
  const [edits, setEdits] = useState<Texts | null>(null)
  const [draft, setDraft] = useState<NextBlock | null>(null)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const texts = edits ?? auto
  const block = draft ?? model.nextBlock
  const final: ReportModel = { ...model, nextBlock: block, strengths: toItems(texts.strengths), toImprove: toItems(texts.toImprove) }
  const poses = useQuery({
    queryKey: ['report-poses', ...model.movements.map((m) => m.name)], staleTime: Infinity, queryFn: () => loadPoses(model),
  })
  const canSave = membership.role === 'admin' || (membership.role === 'coach' && athlete.coach_id === userId)

  const download = async () => {
    setBusy(true); setFailure(null)
    try {
      await downloadReport(final)
    } catch (e) {
      setFailure(messageOf(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy} onClick={() => void download()} className="rounded bg-accent px-4 py-2 text-sm font-semibold text-accent-fg disabled:opacity-50">
          {busy ? 'Création du PDF…' : 'Télécharger le PDF'}
        </button>
        {failure && <p role="alert" className="text-sm text-red-600">PDF non créé : {failure}</p>}
      </div>
      <TextEditor athleteId={athlete.id} auto={auto} texts={texts} onTexts={setEdits} block={block} onBlock={setDraft} savedBlock={model.nextBlock} canSave={canSave} />
      <div className="max-w-[1200px] overflow-hidden rounded-lg border"><ReportDocument model={final} poses={poses.data ?? NO_POSES} /></div>
    </>
  )
}

export default function AthleteReport() {
  const { id } = useParams()
  const [period, setPeriod] = useState(() => lastWeeks(9))
  const athlete = useAthlete(id)
  const valid = periodError(period) === null
  const report = useReport(athlete.data, period.from, period.to, valid)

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

  return (
    <div className="space-y-4">
      <Link to={`/athletes/${athlete.data.id}`} className="text-sm text-slate-500 underline">← {athlete.data.full_name}</Link>
      <PeriodPicker value={period} onChange={setPeriod} />
      {!valid ? null
        : report.isPending ? <p role="status" className="text-slate-500">Chargement du rapport…</p>
        : report.isError ? (
          <div role="alert" className="space-y-2">
            <p>Le rapport n’a pas pu être chargé : {messageOf(report.error)}</p>
            <button type="button" onClick={() => void report.refetch()} className="rounded border bg-white px-3 py-1 text-sm">Réessayer</button>
          </div>
        )
        : <EditableReport key={`${period.from} ${period.to}`} athlete={athlete.data} model={report.data} />}
    </div>
  )
}
