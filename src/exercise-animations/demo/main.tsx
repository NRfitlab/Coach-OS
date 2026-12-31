// Page de démonstration, hors de l'application : npm run dev, puis /src/exercise-animations/demo/index.html
import { StrictMode, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../index.css'
import { ExerciseAnimation, listExerciseAnimations, slugOf, type AnimationLayer } from '..'
import { LIST } from './list'

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const TOTAL = LIST.reduce((n, [, names]) => n + names.length, 0)

function Demo() {
  const [labels, setLabels] = useState<ReadonlyMap<string, string>>(new Map())
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('')
  const [width, setWidth] = useState(210)
  const [layer, setLayer] = useState<AnimationLayer>('muscles')
  const [main, setMain] = useState('#dfe95f')
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => { void listExerciseAnimations().then((all) => setLabels(new Map(all.map((x) => [x.slug, x.exercise.label])))) }, [])

  const shown = useMemo(() => {
    const words = plain(search).split(/\s+/).filter(Boolean)
    return LIST.filter(([g]) => !group || g === group)
      .map(([g, names]) => [g, names.filter((n) => { const text = plain(`${n} ${labels.get(slugOf(n)) ?? ''}`); return words.every((w) => text.includes(w)) })] as const)
      .filter(([, names]) => names.length)
  }, [search, group, labels])
  const count = shown.reduce((n, [, names]) => n + names.length, 0)
  const missing = labels.size ? LIST.flatMap(([, names]) => names).filter((n) => !labels.has(slugOf(n))) : []
  const field = 'h-11 rounded border border-slate-600 bg-slate-900 px-3 text-base text-slate-100'

  return (
    <div className="min-h-screen bg-[#0e0f12] text-slate-100">
      <header className="z-10 space-y-3 border-b border-slate-800 bg-[#0e0f12] p-3 sm:sticky sm:top-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h1 className="text-lg font-semibold">Animations d’exercices</h1>
          <p className="text-sm text-slate-400" role="status" data-count={count}>
            {count} affichées, {labels.size ? TOTAL - missing.length : '…'} animées sur {TOTAL}{missing.length > 0 && ` (manquent : ${missing.join(', ')})`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher" aria-label="Rechercher un exercice" className={`${field} min-w-0 flex-1 basis-40`} />
          <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Groupe" className={`${field} min-w-0 max-w-full appearance-none`}>
            <option value="">Tous les groupes</option>
            {LIST.map(([g, names]) => <option key={g} value={g}>{g} ({names.length})</option>)}
          </select>
          <button type="button" onClick={() => setPlaying((p) => !p)} className={field}>{playing ? 'Tout arrêter' : 'Tout lire'}</button>
          <button type="button" onClick={() => setLayer((l) => (l === 'muscles' ? 'fibres' : 'muscles'))} className={field}>{layer === 'muscles' ? 'Voir les fibres' : 'Voir les muscles'}</button>
          <label className="flex h-11 items-center gap-2">Taille <input type="range" min={140} max={420} value={width} onChange={(e) => setWidth(+e.target.value)} className="w-24" /></label>
          <label className="flex h-11 items-center gap-2">Couleur <input type="color" value={main} onChange={(e) => setMain(e.target.value)} className="h-9 w-11" /></label>
        </div>
      </header>
      {shown.map(([g, names]) => (
        <section key={g} className="p-3">
          <h2 className="mb-3 font-medium">{g} <span className="text-slate-400">{names.length}</span></h2>
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${width}px, 46%), 1fr))` }}>
            {names.map((n) => (
              <figure key={n}>
                <ExerciseAnimation exercise={n} layer={layer} colors={{ main }} playing={playing} controls={false} rotatable />
                <figcaption className="pt-1 text-sm leading-tight">{labels.get(slugOf(n)) ?? n}<span className="block text-xs text-slate-400">{n}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
      <section className="p-3">
        <h2 className="mb-3 font-medium">Affichage de repli</h2>
        <ExerciseAnimation exercise="Exercice personnel" size={width} />
      </section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Demo /></StrictMode>)
