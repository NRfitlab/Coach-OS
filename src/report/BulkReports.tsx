import { useState } from 'react'
import type { Athlete } from '../domain/athlete'
import { messageOf } from '../lib/utils'
import { downloadAll, type BulkResult } from './download'
import { PeriodPicker, lastWeeks, periodError } from './PeriodPicker'

/** Rapports de tous les athlètes actifs, en une action : un PDF chacun, dans un seul fichier ZIP. */
export function BulkReports({ athletes }: { athletes: Athlete[] }) {
  const [period, setPeriod] = useState(() => lastWeeks(9))
  const [progress, setProgress] = useState<number | null>(null)
  const [result, setResult] = useState<BulkResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const active = athletes.filter((a) => (a.status ?? 'active') === 'active')

  const run = async () => {
    setResult(null); setError(null); setProgress(0)
    try {
      setResult(await downloadAll(active, period, setProgress))
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setProgress(null)
    }
  }
  return (
    <section aria-label="Rapports de tous les athlètes" className="space-y-3 rounded-lg border bg-white p-4 text-sm">
      <PeriodPicker value={period} onChange={setPeriod} disabled={progress !== null} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={progress !== null || active.length === 0 || periodError(period) !== null} onClick={() => void run()}
          className="rounded bg-accent px-4 py-2 font-semibold text-accent-fg disabled:opacity-50">
          Générer les rapports ({active.length} athlète{active.length > 1 ? 's' : ''} actif{active.length > 1 ? 's' : ''})
        </button>
        {progress !== null && <p role="status">{progress} sur {active.length} traité{progress > 1 ? 's' : ''}…</p>}
      </div>
      {error && <p role="alert" className="text-red-600">Génération impossible : {error}</p>}
      {result && (
        <div role="status" className="space-y-1">
          <p>{result.done === 0 ? 'Aucun rapport généré.' : `${result.done} rapport${result.done > 1 ? 's' : ''} dans le fichier ZIP téléchargé.`}</p>
          {result.empty.length > 0 && <p className="text-slate-600">Sans séance sur la période, pas de rapport : {result.empty.join(', ')}.</p>}
          {result.failed.map((f) => <p key={f.name} className="text-red-600">Échec pour {f.name} : {f.reason}</p>)}
        </div>
      )}
    </section>
  )
}
