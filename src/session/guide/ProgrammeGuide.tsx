// Programme guidé : page du client et aperçu du coach. D'abord tout le programme, puis un guide plein écran, une étape par exercice.
// Superset, circuit, AMRAP… : une seule étape, un seul bouton par tour.
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import ExerciseMedia from '../../components/ExerciseMedia'
import type { Sheets, SheetsState } from '../../domain/exerciseSheet'
import type { SetInput, SetRow } from '../api'
import { draftOfSaved, sameDraft, toSet, type Draft, type Field } from '../fields'
import { countDone, doseOfSet, isDone, savedOf, type Block, type Item, type View } from './model'
import { Dose, Facts, Heading, PRIMARY, Rest, RestClock, SECONDARY, Stepper, type RestTimer } from './parts'

type Unit = { id: string; block: Block; items: Item[]; rows: number; grouped: boolean; name: string }
const unitsOf = (view: View): Unit[] => view.blocks.flatMap((block): Unit[] => block.grouped
  ? [{ id: block.id, block, items: block.items, rows: block.rounds, grouped: true, name: block.label }]
  : block.items.map((x) => ({ id: x.id, block, items: [x], rows: x.rows, grouped: false, name: x.name })))
const lines = (u: Unit, i: number) => u.items.filter((x) => x.plan && (i <= x.rows || i > u.rows))
const rowDone = (u: Unit, i: number, sets: SetRow[]) => lines(u, i).length > 0 && lines(u, i).every((x) => savedOf(sets, x.id, i))
const unitDone = (u: Unit, sets: SetRow[]) => u.rows > 0 && Array.from({ length: u.rows }, (_, k) => k + 1).every((i) => rowDone(u, i, sets))
const firstLeft = (u: Unit, sets: SetRow[]) => { for (let i = 1; i <= u.rows; i++) if (!rowDone(u, i, sets)) return i; return Math.max(u.rows, 1) }
/** Largeur (px) à partir de laquelle programme et guide sont côte à côte : `@4xl`. */
const WIDE = 896
const by = (f: Field) => (f.key === 'loadKg' ? 2.5 : f.key === 'distanceM' ? 50 : f.key === 'durationS' && f.scale === undefined ? 5 : 1)
const unitText = (f: Field) => (f.key === 'loadKg' ? (f.unit === 'kg par haltère' ? 'kg / haltère' : 'kg') : f.unit ? `${f.label} (${f.unit})` : f.label)

export type GuideProps = {
  view: View
  sheets: Sheets
  sheetsState: SheetsState
  onRetrySheets: () => void
  /** Séries validées ; `refused` : refusées par le serveur, à corriger. */
  sets: SetRow[]
  refused: SetRow[]
  /** `null` : aperçu, saisie inactive. */
  onSave: ((sets: SetInput[]) => void) | null
  done: boolean
  end: ReactNode
  /** Sur un écran étroit : guide affiché à la place du programme. */
  guide: boolean
  onGuide: (v: boolean) => void
  toTop: () => void
  embedded?: boolean
}
type Shared = Pick<GuideProps, 'sets' | 'refused' | 'onSave'> & { media: (x: Item, className: string) => ReactNode }

/** Saisie d'une série, ou d'un tour entier : tout est validé ensemble, rien n'est enregistré si une valeur est refusée. */
function Entry({ unit, index, sets, refused, onSave, media, onDone }: { unit: Unit; index: number; onDone: () => void } & Shared) {
  const items = lines(unit, index), word = unit.grouped ? 'le tour' : 'la série'
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() => Object.fromEntries(items.map((x) => { const s = savedOf(sets, x.id, index) ?? savedOf(refused, x.id, index); return [x.id, s ? draftOfSaved(s, x.plan!.fields) : x.plan!.prefill] })))
  const [error, setError] = useState<string | null>(null)
  const set = (id: string, k: Field['key'], v: string) => setDrafts((d) => ({ ...d, [id]: { ...d[id], [k]: v } }))
  const saved = rowDone(unit, index, sets), dirty = !saved || items.some((x) => !sameDraft(drafts[x.id], draftOfSaved(savedOf(sets, x.id, index)!, x.plan!.fields), x.plan!.fields))
  const off = onSave === null, bad = items.some((x) => savedOf(refused, x.id, index))
  const submit = () => {
    if (!onSave) return
    if (!dirty) return onDone()
    const out: SetInput[] = []
    for (const x of items) {
      const r = toSet(x.id, index, drafts[x.id], x.plan!.fields, savedOf(sets, x.id, index)?.performedAt ?? new Date().toISOString())
      if (!r.ok) return setError(items.length > 1 ? `${x.name}. ${r.error}` : r.error)
      out.push(r.set)
    }
    setError(null); onSave(out); onDone()
  }
  const solo = unit.grouped ? null : items[0], main = solo?.plan!.fields.filter((f) => f.key !== 'rpe') ?? []
  return (
    <div className="space-y-4">
      {solo ? (
        <div className="space-y-3">
          <div className={main.length > 1 ? 'grid items-end gap-3 min-[360px]:grid-cols-2' : ''}>{main.map((f) => <Stepper key={f.key} field={f} value={drafts[solo.id][f.key] ?? ''} onChange={(v) => set(solo.id, f.key, v)} by={by(f)} disabled={off} />)}</div>
          {solo.plan!.fields.some((f) => f.key === 'rpe') && (
            <label className="flex items-center justify-between gap-4 text-sm text-slate-600">RPE de la série (facultatif)<input disabled={off} inputMode="decimal" value={drafts[solo.id].rpe ?? ''} onChange={(e) => set(solo.id, 'rpe', e.target.value)} className="h-11 w-20 rounded border border-slate-400 bg-white px-2 text-center text-base text-slate-900" /></label>
          )}
        </div>
      ) : (
        <ul className="space-y-5">
          {items.map((x) => (
            <li key={x.id} className="flex gap-3">
              {media(x, 'w-24 flex-none self-start')}
              <div className="min-w-0 flex-1 space-y-2">
                <div><h3 className="font-semibold leading-snug [overflow-wrap:anywhere]"><span className="mr-2 font-mono text-sm font-normal text-slate-600">{x.code}</span>{x.name}</h3><Dose item={{ ...x, dose: x.plan && x.plan.sets > 1 ? doseOfSet(x) : x.dose }} className="text-accent-ink" />{x.facts.length > 0 && <p className="text-sm text-slate-600">{x.facts.map((f) => `${f.label} : ${f.value}`).join(' · ')}</p>}{x.hint && <p className="text-sm text-slate-600">{x.hint}</p>}</div>
                <div className="flex gap-2">
                  {x.plan!.fields.map((f) => (
                    <label key={f.key} className="min-w-0 flex-1 text-xs text-slate-500"><span className="block pb-1">{unitText(f)}</span><input disabled={off} inputMode="decimal" aria-label={`${x.name}, tour ${index}, ${unitText(f)}`} value={drafts[x.id][f.key] ?? ''} onChange={(e) => set(x.id, f.key, e.target.value)} className="h-11 w-full min-w-0 rounded border border-slate-400 bg-white px-1.5 text-base tabular-nums text-slate-900" /></label>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {bad && !error && <p role="alert" className="text-sm text-red-600">Refusé par le serveur : vérifiez les valeurs et validez à nouveau.</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="sticky bottom-0 -mx-4 bg-slate-50 p-4 @4xl:static @4xl:m-0 @4xl:bg-transparent @4xl:p-0">
        <button type="button" disabled={off} onClick={submit} className={`h-14 w-full text-lg ${PRIMARY}`}>{!saved ? (unit.rows > 1 || index > 1 ? `Valider ${word} ${index}` : 'Valider') : dirty ? 'Mettre à jour' : 'Continuer'}</button>
      </div>
    </div>
  )
}

function Guide({ unit, onRest, onNext, after, toTop, ...shared }: { unit: Unit; onRest: (s: number | null) => void; onNext: () => void; after: Unit | undefined; toTop: () => void } & Shared) {
  const { sets, refused, media } = shared
  const [index, setIndex] = useState(() => firstLeft(unit, sets)), [extra, setExtra] = useState(0)
  const total = Math.max(unit.rows + extra, index), solo = unit.grouped ? null : unit.items[0]
  const done = () => {
    const items = lines(unit, index), rest = items[items.length - 1]?.restSeconds ?? unit.block.restSeconds
    // La série en cours n'est pas encore dans `sets` : elle est exclue de la recherche de la suivante.
    const next = Array.from({ length: total }, (_, k) => k + 1).find((i) => i !== index && !rowDone(unit, i, sets))
    onRest(next || after ? rest : null)
    if (next) { setIndex(next); toTop() } else onNext()
  }
  return (
    <div className="space-y-4">
      {solo && media(solo, 'mx-auto w-full max-w-36 @4xl:max-w-60')}
      <div className="space-y-1">
        <p className="text-sm text-slate-600">Bloc {unit.block.letter}{!unit.grouped && ` · ${unit.block.label}`}{unit.block.context && ` · ${unit.block.context}`}</p>
        <h2 className="text-2xl font-semibold leading-tight [overflow-wrap:anywhere]">{unit.name}</h2>
        {unit.block.rule && <p className={unit.grouped ? 'text-lg text-accent-ink' : 'text-sm font-medium'}>{unit.block.rule}</p>}
        {solo && <Dose item={solo} className="text-xl text-accent-ink" />}
        {solo?.text && <p className="text-lg [overflow-wrap:anywhere]">{solo.text}</p>}
        {solo?.hint && <p className="text-sm text-slate-600">{solo.hint}</p>}
        {unit.grouped && unit.items.filter((x) => !x.plan).map((x) => <p key={x.id} className="text-sm">{x.name} : {x.text}</p>)}
      </div>
      {solo && <Facts item={solo} />}
      {unit.rows > 0 ? (
        <>
          {(total > 1 || unitDone(unit, sets)) && (
            <div role="group" aria-label={unit.grouped ? 'Tours' : 'Séries'} className="flex flex-wrap gap-2">
              {Array.from({ length: total }, (_, k) => k + 1).map((i) => { const ok = rowDone(unit, i, sets), bad = lines(unit, i).some((x) => savedOf(refused, x.id, i)), state = ok ? (unit.grouped ? ', validé' : ', validée') : bad ? (unit.grouped ? ', refusé' : ', refusée') : ''; return <button key={i} type="button" onClick={() => setIndex(i)} aria-current={i === index ? 'step' : undefined} aria-label={`${unit.grouped ? 'Tour' : 'Série'} ${i}${state}`} className={`flex h-11 min-w-11 items-center justify-center rounded px-2 tabular-nums ${ok ? 'bg-accent text-accent-fg' : bad ? 'border border-red-600 text-red-600' : 'border border-slate-400'} ${i === index ? 'font-bold outline-2 outline-offset-2 outline-slate-700' : ''}`}>{ok ? <Check size={18} aria-hidden /> : bad ? `${i} !` : i}</button> })}
              {unitDone(unit, sets) && <button type="button" onClick={() => { setExtra(total - unit.rows + 1); setIndex(total + 1) }} className="h-11 px-2 text-sm underline underline-offset-4">Ajouter {unit.grouped ? 'un tour' : 'une série'}</button>}
            </div>
          )}
          <Entry key={`${unit.id}-${index}`} unit={unit} index={index} {...shared} onDone={done} />
        </>
      ) : <button type="button" onClick={() => { onRest(null); onNext() }} className={`h-14 w-full text-lg ${SECONDARY}`}>Continuer</button>}
      <button type="button" onClick={() => { onRest(null); onNext() }} className="flex min-h-11 w-full items-center justify-between gap-3 border-t border-slate-300 pt-2 text-left text-sm text-slate-600"><span>Ensuite : {after ? after.name : 'fin de la séance'}</span><ChevronRight size={18} aria-hidden className="flex-none" /></button>
    </div>
  )
}

export default function ProgrammeGuide({ view, sheets, sheetsState, onRetrySheets, sets, refused, onSave, done, end, guide, onGuide, toTop, embedded = false }: GuideProps) {
  const units = unitsOf(view), count = units.filter((u) => unitDone(u, sets)).length, left = units.filter((u) => u.rows > 0 && !unitDone(u, sets))
  const [at, setAt] = useState(() => { const i = units.findIndex((u) => u.rows > 0 && !unitDone(u, sets)); return i < 0 ? units.length : i })
  const [rest, setRest] = useState<RestTimer | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const unit = units[at] as Unit | undefined, started = sets.length > 0
  // Côte à côte (écran large), le programme reste à sa place quand on change d'exercice.
  const top = () => { if ((root.current?.clientWidth ?? 0) < WIDE) toTop() }
  const go = (i: number) => { setAt(i); onGuide(true); top() }
  const pick = (i: number) => { if (i !== at) setRest(null); go(i) }
  // Retour du téléphone : le programme réapparaît en haut de page.
  const latest = useRef(top)
  useEffect(() => { latest.current = top })
  useEffect(() => { latest.current() }, [guide])
  const media = (x: Item, className: string) => x.hasExercise && (
    <ExerciseMedia
      exercise={x.exercise} label={x.name} sheet={x.exerciseId ? sheets[x.exerciseId] : undefined} state={sheetsState} onRetry={onRetrySheets}
      clock={rest && <RestClock rest={rest} />} className={className}
    />
  )
  return (
    <div ref={root} className="@container">
    <div className="mx-auto max-w-md p-4 @4xl:grid @4xl:max-w-5xl @4xl:grid-cols-[minmax(0,1fr)_24rem] @4xl:items-start @4xl:gap-12 @4xl:py-8">
      <div className={`space-y-6 ${guide ? 'hidden @4xl:block' : ''}`}>
        <Heading view={view} title={embedded ? 'h2' : 'h1'}>{done ? <p className="text-sm text-slate-600">Séance terminée</p> : started && <p className="text-sm text-slate-600">{count} étape{count > 1 ? 's' : ''} sur {units.length} terminée{count > 1 ? 's' : ''}</p>}</Heading>
        {view.blocks.map((b) => (
          <section key={b.id}>
            <h2 className="flex items-baseline gap-2 border-b border-slate-400 pb-1 text-sm font-semibold"><span className="font-mono">{b.letter}</span>{b.label}{b.context && <span className="font-normal text-slate-600">{b.context}</span>}</h2>
            {b.rule && <p className="pt-2 text-sm font-medium text-accent-ink">{b.rule}</p>}
            <ul>
              {b.items.map((x) => {
                const i = units.findIndex((u) => u.items.includes(x)), ok = isDone(sets, x), n = countDone(sets, x)
                return (
                  <li key={x.id} className="border-b border-slate-300">
                    <button type="button" onClick={() => pick(i)} aria-current={i === at ? 'step' : undefined} className={`flex min-h-14 w-full items-center gap-3 py-2 text-left ${i === at ? '@4xl:bg-slate-200 @4xl:px-2' : ''}`}>
                      <span className={`flex h-7 w-7 flex-none items-center justify-center rounded-full font-mono text-xs ${ok ? 'bg-accent text-accent-fg' : 'border border-slate-400 text-slate-600'}`}>{ok ? <Check size={16} aria-label="Terminé" /> : x.code}</span>
                      <span className="min-w-0 flex-1"><span className="block font-medium leading-snug [overflow-wrap:anywhere]">{x.name}</span><Dose item={x} className="text-sm text-slate-700" />{x.text && <span className="block text-sm text-slate-700 [overflow-wrap:anywhere]">{x.text}</span>}</span>
                      {n > 0 && !ok && <span className="text-sm tabular-nums text-slate-600">{n}/{x.rows}</span>}
                      <ChevronRight size={18} aria-hidden className="flex-none text-slate-500" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        <button type="button" onClick={() => pick(units.length)} className="h-11 text-sm underline underline-offset-4">Terminer la séance</button>
        <div className="sticky bottom-0 -mx-4 bg-slate-50 p-4 @4xl:hidden"><button type="button" onClick={() => go(at)} className={`min-h-14 w-full px-3 py-2 ${PRIMARY}`}>{!started ? 'Commencer' : unit ? `Reprendre : ${unit.name}` : 'Terminer la séance'}</button></div>
      </div>
      <div className={`space-y-4 @4xl:sticky @4xl:top-8 @4xl:block ${guide ? '' : 'hidden'}`}>
        <nav aria-label="Avancement" className="space-y-2">
          <div className="flex h-11 items-center justify-between text-sm"><button type="button" onClick={() => onGuide(false)} className="-ml-1 flex h-11 items-center gap-1 font-medium @4xl:hidden"><ChevronLeft size={18} aria-hidden />Programme</button><span className="tabular-nums text-slate-600">{unit ? `Étape ${at + 1} sur ${units.length}` : 'Dernière étape'}</span></div>
          <div aria-hidden className="flex gap-1">{units.map((u, i) => <span key={u.id} className={`h-1 flex-1 ${unitDone(u, sets) ? 'bg-accent-ink' : i === at ? 'bg-slate-500' : 'bg-slate-300'}`} />)}</div>
        </nav>
        {rest && unit && <Rest key={rest.end} rest={rest} onEnd={() => setRest(null)} />}
        {unit
          ? <Guide key={unit.id} unit={unit} after={units[at + 1]} sets={sets} refused={refused} onSave={onSave} media={media} toTop={top} onNext={() => go(at + 1)} onRest={(s) => setRest(s ? { end: Date.now() + s * 1000, seconds: s } : null)} />
          : (
            <div className="space-y-6">
              {left.length > 0 && !done && <div className="space-y-1"><p className="text-sm font-medium">{left.length} étape{left.length > 1 ? 's' : ''} à compléter</p><ul>{left.map((u) => <li key={u.id}><button type="button" onClick={() => pick(units.indexOf(u))} className="flex min-h-11 w-full items-center justify-between gap-3 border-b border-slate-300 text-left text-sm"><span>{u.name}</span><ChevronRight size={18} aria-hidden className="flex-none text-slate-500" /></button></li>)}</ul></div>}
              {end}
            </div>
          )}
      </div>
    </div>
    </div>
  )
}
