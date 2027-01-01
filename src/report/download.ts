import type { Athlete } from '../domain/athlete'
import { messageOf } from '../lib/utils'
import { fetchReport } from './data'
import { reportFileName, uniqueNames, type ReportModel } from './model'
import type { Range } from './PeriodPicker'

function save(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** Le générateur et ses polices ne sont téléchargés qu'au premier export. */
export async function downloadReport(model: ReportModel): Promise<void> {
  const { renderPdf } = await import('./pdf/render')
  save(new Blob([await renderPdf(model) as BlobPart], { type: 'application/pdf' }), reportFileName(model.athlete, model.from, model.to))
}

export type BulkResult = { done: number; empty: string[]; failed: { name: string; reason: string }[] }

/** Un PDF par athlète, réunis dans un seul ZIP. Un échec n'arrête pas les autres. */
export async function downloadAll(athletes: Athlete[], { from, to }: Range, onProgress: (n: number) => void): Promise<BulkResult> {
  const [{ renderPdf }, { zip }] = await Promise.all([import('./pdf/render'), import('./pdf/zip')])
  const result: BulkResult = { done: 0, empty: [], failed: [] }
  const files: { name: string; data: Uint8Array }[] = []
  for (const [i, a] of athletes.entries()) {
    try {
      const model = await fetchReport(a, from, to)
      if (model.sessions.total === 0) result.empty.push(a.full_name)
      else files.push({ name: reportFileName(a.full_name, from, to), data: await renderPdf(model) })
    } catch (e) {
      result.failed.push({ name: a.full_name, reason: messageOf(e) })
    }
    onProgress(i + 1)
  }
  result.done = files.length
  if (files.length > 0) {
    const names = uniqueNames(files.map((f) => f.name))
    save(zip(files.map((f, i) => ({ ...f, name: names[i] }))), `Rapports - ${from} au ${to}.zip`)
  }
  return result
}
