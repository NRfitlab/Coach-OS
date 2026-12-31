import { Dumbbell } from 'lucide-react'
import { useState } from 'react'
import { ExerciseAnimation } from '../exercise-animations'

/** Remplacement : illustration de la bibliothèque si elle existe, sinon un visuel neutre. Même format 4:5 que l'animation. */
function Substitute({ label, image }: { label: string; image: string | undefined }) {
  const [failed, setFailed] = useState<string | null>(null)
  if (image && failed !== image) {
    return (
      <img
        src={image} alt={label} loading="lazy" onError={() => setFailed(image)}
        data-exercise-substitute="image"
        className="aspect-[4/5] w-full rounded bg-slate-100 object-contain"
      />
    )
  }
  return (
    <div
      data-exercise-substitute="neutral"
      className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded bg-slate-100 p-2 text-center text-xs text-slate-500"
    >
      <Dumbbell size={24} aria-hidden />
      Démonstration non disponible
    </div>
  )
}

/** Démonstration d'un exercice dans une séance : animation, sinon illustration, sinon visuel neutre. La place est réservée d'emblée. */
export default function ExerciseMedia({ exercise, label, image }: {
  /** Nom anglais (`exercises.name`), figé dans le snapshot de la séance : il désigne l'animation. */
  exercise: string | null
  label: string
  image: string | undefined
}) {
  const substitute = <Substitute label={label} image={image} />
  return (
    <div className="w-36 flex-none">
      {exercise ? <ExerciseAnimation exercise={exercise} fallback={substitute} /> : substitute}
    </div>
  )
}
