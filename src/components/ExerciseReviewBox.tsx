import { useSetReviewed, type ExerciseReview } from '../athletes/exerciseLibrary'
import { formatDate, messageOf } from '../lib/utils'

/** Validation de la fiche par l'organisation : réservée à l'espace coach. */
export default function ExerciseReviewBox({ exerciseId, organizationId, review, canReview, custom }: {
  exerciseId: string
  organizationId: string
  review: ExerciseReview | undefined
  canReview: boolean
  custom: boolean
}) {
  const setReviewed = useSetReviewed()
  return (
    <div className="rounded border bg-white p-3 text-sm">
      {review ? (
        <p className="text-green-800">Fiche validée le {formatDate(review.reviewed_at.slice(0, 10))}.</p>
      ) : (
        <p className="text-amber-800">
          {custom ? 'Fiche personnalisée de l’organisation, pas encore validée.' : 'Fiche rédigée par Coach OS à partir de pratiques usuelles, à relire avant usage.'}
        </p>
      )}
      {canReview ? (
        <button
          type="button"
          disabled={setReviewed.isPending}
          onClick={() => setReviewed.mutate({ organizationId, exerciseId, reviewed: !review })}
          className="mt-2 rounded border bg-white px-3 py-1 text-sm disabled:opacity-50"
        >
          {review ? 'Retirer la validation' : 'Valider la fiche'}
        </button>
      ) : (
        <p className="mt-2 text-slate-500">Seuls l’administrateur et les coachs valident les fiches.</p>
      )}
      {setReviewed.isError && <p role="alert" className="mt-2 text-red-600">Erreur : {messageOf(setReviewed.error)}</p>}
    </div>
  )
}
