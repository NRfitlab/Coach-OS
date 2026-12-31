import { useExercisePreviewImages } from '../athletes/exerciseImages'
import type { Snapshot } from '../domain/snapshot'
import { SessionBlocks, SessionHeader } from './SessionBlocks'

const nothing = () => {}

/** Aperçu coach : mêmes composants que la page ouverte par le client, champs inactifs. */
export default function SessionPreview({ snapshot }: { snapshot: Snapshot }) {
  const ids = [...new Set(snapshot.blocks.flatMap((b) => b.lines.flatMap((l) => (l.exerciseId ? [l.exerciseId] : []))))]
  const images = useExercisePreviewImages(ids)
  return (
    <section
      aria-label="Aperçu de la séance côté client"
      className="max-h-[80vh] max-w-md space-y-6 overflow-y-auto rounded-lg border bg-slate-50 p-4"
    >
      <SessionHeader snapshot={snapshot} scheduledOn={null} title="h2" />
      <SessionBlocks token={null} snapshot={snapshot} images={images.data ?? {}} sets={[]} states={{}} onQueued={nothing} />
    </section>
  )
}
