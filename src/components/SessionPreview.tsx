import { useMemo, useRef, useState } from 'react'
import { useExerciseSheets } from '../athletes/exerciseLibrary'
import type { Snapshot } from '../domain/snapshot'
import FinalPanel from '../session/FinalPanel'
import { viewOf } from '../session/guide/model'
import ProgrammeGuide from '../session/guide/ProgrammeGuide'

/** Aperçu coach : le même programme guidé que la page ouverte par le client, champs inactifs. */
export default function SessionPreview({ snapshot }: { snapshot: Snapshot }) {
  const ids = [...new Set(snapshot.blocks.flatMap((b) => b.lines.flatMap((l) => (l.exerciseId ? [l.exerciseId] : []))))]
  const sheets = useExerciseSheets(ids)
  const view = useMemo(() => viewOf(snapshot, null), [snapshot])
  const [guide, setGuide] = useState(false), box = useRef<HTMLElement>(null)
  return (
    <section
      ref={box}
      aria-label="Aperçu de la séance côté client"
      className="max-h-[80vh] max-w-md overflow-y-auto rounded-lg border bg-slate-50"
    >
      <ProgrammeGuide
        view={view} sheets={sheets.data ?? {}} sheetsState={sheets.data ? 'ready' : sheets.isFetching ? 'loading' : 'error'} onRetrySheets={() => void sheets.refetch()} sets={[]} refused={[]} onSave={null} done={false}
        guide={guide} onGuide={setGuide} toTop={() => box.current?.scrollTo(0, 0)} embedded
        end={<FinalPanel token={null} assignment={null} hasSets={false} pendingFinal={undefined} onQueued={() => {}} />}
      />
    </section>
  )
}
