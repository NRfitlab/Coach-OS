import { useState } from 'react'
import { messageOf } from '../lib/utils'
import { useSaveNextBlock } from './data'
import { toItems, type NextBlock } from './model'

export type Texts = { strengths: string; toImprove: string }

const FIELD = 'block w-full rounded border bg-white px-3 py-2'

/** Corrections du coach avant l'export. Les textes d'analyse restent dans la page ; seul le prochain bloc est enregistré. */
export function TextEditor({ athleteId, auto, texts, onTexts, block, onBlock, savedBlock, canSave }: {
  athleteId: string
  auto: Texts
  texts: Texts
  onTexts: (t: Texts) => void
  block: NextBlock
  onBlock: (b: NextBlock) => void
  savedBlock: NextBlock
  canSave: boolean
}) {
  const save = useSaveNextBlock()
  const [saved, setSaved] = useState(false)
  const edited = texts.strengths !== auto.strengths || texts.toImprove !== auto.toImprove
  const dirty = block.theme.trim() !== savedBlock.theme || block.period.trim() !== savedBlock.period
  const change = (b: NextBlock) => { setSaved(false); onBlock(b) }
  return (
    <details className="rounded-lg border bg-white p-4 text-sm">
      <summary className="cursor-pointer font-medium">Corriger les textes avant l’export</summary>
      <div className="mt-4 space-y-5">
        <fieldset className="space-y-2">
          <legend className="font-medium">Prochain bloc</legend>
          <div className="flex flex-wrap items-end gap-3">
            <label className="grow space-y-1">Thème
              <input value={block.theme} maxLength={80} placeholder="Développement de la force" onChange={(e) => change({ ...block, theme: e.target.value })} className={FIELD} />
            </label>
            <label className="space-y-1">Période
              <input value={block.period} maxLength={40} placeholder="Janvier 2027" onChange={(e) => change({ ...block, period: e.target.value })} className={FIELD} />
            </label>
            {canSave && (
              <button type="button" disabled={!dirty || save.isPending} className="rounded border px-3 py-2 disabled:opacity-50"
                onClick={() => save.mutate({ athleteId, block }, { onSuccess: () => setSaved(true) })}>
                {save.isPending ? 'Enregistrement…' : 'Enregistrer pour cet athlète'}
              </button>
            )}
          </div>
          {save.isError && <p role="alert" className="text-red-600">Prochain bloc non enregistré : {messageOf(save.error)}</p>}
          {saved && !dirty && <p role="status" className="text-slate-600">Enregistré. Il apparaîtra aussi dans la génération groupée.</p>}
        </fieldset>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1">Points forts (un par ligne)
            <textarea rows={6} value={texts.strengths} onChange={(e) => onTexts({ ...texts, strengths: e.target.value })} className={FIELD} />
          </label>
          <label className="space-y-1">À travailler (un par ligne)
            <textarea rows={6} value={texts.toImprove} onChange={(e) => onTexts({ ...texts, toImprove: e.target.value })} className={FIELD} />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={!edited} onClick={() => onTexts(auto)} className="rounded border px-3 py-1 disabled:opacity-50">Revenir aux textes automatiques</button>
          <p className="text-xs text-slate-500">
            {toItems(texts.strengths).length + toItems(texts.toImprove).length} phrases. Ces corrections figurent dans le PDF mais ne sont pas enregistrées : elles disparaissent si vous changez de période ou quittez la page.
          </p>
        </div>
      </div>
    </details>
  )
}
