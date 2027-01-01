import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAthlete } from '../athletes/api'
import { useVolume } from '../athletes/progression'
import { MUSCLE_LABEL } from '../domain/exerciseLabels'
import { fmt } from '../domain/review'
import { SETS_LANDMARK, lastMondays, setsByMuscle, tonnageByExercise, type VolumeRow } from '../domain/volume'
import { formatDate } from '../lib/utils'
import { toISO } from '../lib/week'

const WEEKS = [4, 8, 12]
const short = (iso: string): string => formatDate(iso).slice(0, 5)
const HEAD = 'py-1 pr-3 text-right whitespace-nowrap'

function WeekHeads({ mondays, selected, onSelect }: { mondays: string[]; selected?: number; onSelect?: (i: number) => void }) {
  return mondays.map((m, i) => (
    <th key={m} className={HEAD}>
      {onSelect
        ? <button type="button" aria-pressed={i === selected} onClick={() => onSelect(i)} className={i === selected ? 'rounded bg-accent px-1 text-accent-fg' : 'px-1 underline'}>{short(m)}</button>
        : short(m)}
      {i === mondays.length - 1 && <span className="block text-[10px] normal-case">en cours</span>}
    </th>
  ))
}

function Volume({ rows, mondays, athleteId }: { rows: VolumeRow[]; mondays: string[]; athleteId: string }) {
  const muscles = setsByMuscle(rows, mondays)
  const tonnage = tonnageByExercise(rows, mondays)
  const [chosen, setChosen] = useState<string | null>(null)
  // Par défaut : dernière semaine qui contient des séries.
  const withSets = mondays.map((_, i) => i).filter((i) => muscles.some((m) => m.weeks[i] > 0))
  const week = chosen !== null && mondays.includes(chosen) ? mondays.indexOf(chosen) : withSets.at(-1) ?? mondays.length - 1
  const bars = muscles.filter((m) => m.weeks[week] > 0).sort((a, b) => b.weeks[week] - a.weeks[week])
  const max = Math.max(SETS_LANDMARK * 1.2, ...bars.map((m) => m.weeks[week]))
  const name = (slug: string): string => MUSCLE_LABEL[slug] ?? slug

  if (muscles.length === 0 && tonnage.length === 0) return <p className="text-slate-500">Aucune série de travail saisie sur cette période.</p>
  return (
    <div className="space-y-6">
      {muscles.length > 0 && (
        <section aria-labelledby="muscles" className="space-y-3">
          <h2 id="muscles" className="font-mono text-xs uppercase tracking-wide text-slate-500">Séries par muscle</h2>
          <div className="space-y-3 rounded-lg border bg-white p-4">
            <h3 className="text-sm font-medium">Semaine du {formatDate(mondays[week])}{week === mondays.length - 1 ? ' (en cours)' : ''}</h3>
            {bars.length === 0 && <p className="text-sm text-slate-500">Aucune série cette semaine.</p>}
            <ul className="space-y-2 text-sm">
              {bars.map((m) => (
                <li key={m.muscle} className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-2 sm:grid-cols-[11rem_1fr_3rem]">
                  <span>{name(m.muscle)}</span>
                  <span className="relative h-3" aria-hidden="true">
                    <span className="absolute inset-y-0 left-0 rounded-r bg-accent-ink" style={{ width: `${(m.weeks[week] / max) * 100}%` }} />
                    <span className="absolute -inset-y-1 border-l-2 border-dashed border-slate-400" style={{ left: `${(SETS_LANDMARK / max) * 100}%` }} />
                  </span>
                  <span className="text-right font-semibold">{fmt(m.weeks[week])}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">
              Pointillés : {SETS_LANDMARK} séries, repère courant dans la littérature sur l’hypertrophie, établi sur des séries de musculation. Ni cible ni seuil ; les séries de puissance et de sauts comptées ici ne lui sont pas équivalentes.
            </p>
          </div>
          <div className="overflow-x-auto rounded-lg border bg-white p-3">
            <table className="w-full border-collapse text-sm">
              <caption className="pb-2 text-left text-xs text-slate-500">Choisissez une semaine pour l’afficher ci-dessus.</caption>
              <thead>
                <tr className="align-top font-mono text-xs uppercase text-slate-500">
                  <th className="py-1 pr-3 text-left">Muscle</th>
                  <WeekHeads mondays={mondays} selected={week} onSelect={(i) => setChosen(mondays[i])} />
                </tr>
              </thead>
              <tbody>
                {muscles.map((m) => (
                  <tr key={m.muscle} className="border-t">
                    <th scope="row" className="py-1.5 pr-3 text-left font-medium">{name(m.muscle)}</th>
                    {m.weeks.map((v, i) => <td key={mondays[i]} className={`${HEAD} ${v === 0 ? 'text-slate-400' : ''}`}>{v === 0 ? '—' : fmt(v)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">
            Muscle principal : 1 par série ; muscle secondaire : 0,5. Force, puissance et sauts ; échauffement et conditioning exclus.
          </p>
        </section>
      )}
      {tonnage.length > 0 && (
        <section aria-labelledby="tonnage" className="space-y-3">
          <h2 id="tonnage" className="font-mono text-xs uppercase tracking-wide text-slate-500">Tonnage par exercice (kg)</h2>
          <div className="overflow-x-auto rounded-lg border bg-white p-3">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="align-top font-mono text-xs uppercase text-slate-500">
                  <th className="py-1 pr-3 text-left">Exercice</th>
                  <WeekHeads mondays={mondays} />
                </tr>
              </thead>
              <tbody>
                {tonnage.map((e) => (
                  <tr key={e.exerciseId} className="border-t">
                    <th scope="row" className="min-w-40 py-1.5 pr-3 text-left font-medium">
                      <Link to={`/athletes/${athleteId}/progression?exercice=${e.exerciseId}`} className="underline">{e.label}</Link>
                    </th>
                    {e.weeks.map((c, i) => <td key={mondays[i]} className={`${HEAD} ${c ? '' : 'text-slate-400'}`}>{c ? `${fmt(c.kg)}${c.partial ? ' *' : ''}` : '—'}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">
            {tonnage.some((e) => e.weeks.some((c) => c?.partial)) && '* Partiel : au moins une série sans charge saisie. '}
            Pas de total entre exercices. Exercices au poids du corps exclus.
          </p>
        </section>
      )}
    </div>
  )
}

export default function AthleteVolume() {
  const { id } = useParams()
  const [count, setCount] = useState(8)
  const mondays = lastMondays(toISO(new Date()), count)
  const athlete = useAthlete(id)
  const volume = useVolume(id, mondays[0])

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
  const a = athlete.data
  return (
    <div className="space-y-4">
      <Link to={`/athletes/${a.id}`} className="text-sm text-slate-500 underline">← {a.full_name}</Link>
      <h1 className="font-display text-3xl font-bold tracking-tight">Volume de {a.full_name}</h1>
      <label className="flex items-center gap-2 text-sm">
        Période
        <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="rounded border bg-white px-2 py-1">
          {WEEKS.map((n) => <option key={n} value={n}>{n} semaines</option>)}
        </select>
      </label>
      {volume.isPending ? <p role="status" className="text-slate-500">Chargement…</p>
        : volume.isError ? (
          <div role="alert" className="space-y-2">
            <p>Le volume n’a pas pu être chargé : {volume.error.message}</p>
            <button type="button" onClick={() => void volume.refetch()} className="rounded border bg-white px-3 py-1 text-sm">Réessayer</button>
          </div>
        )
        : <Volume rows={volume.data} mondays={mondays} athleteId={a.id} />}
    </div>
  )
}
