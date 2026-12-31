import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import type { CatalogEntry } from './catalog'
import type { Colors, Layer, Player } from './engine/stage'

export type ExerciseAnimationProps = {
  /** Nom anglais de l'exercice dans Supabase (`exercises.name`) ou identifiant du fichier (`bodyweight-squat`). */
  exercise: string
  /** Largeur : nombre de pixels ou valeur CSS. La hauteur suit (format 4:5). Par défaut, toute la place disponible. */
  size?: number | string
  /** Muscles principaux, muscles d'aide, peau et short. */
  colors?: Partial<Colors>
  /** Fond CSS ; `transparent` pour laisser voir l'écran. */
  background?: string
  /** `muscles` : zones colorées. `fibres` : faisceaux musculaires apparents. */
  layer?: Layer
  /** Lecture pilotée par l'écran. Sans valeur : lecture automatique, sauf si l'appareil demande moins d'animations. */
  playing?: boolean
  onPlayingChange?: (playing: boolean) => void
  /** Bouton lecture / pause dans l'angle. */
  controls?: boolean
  /** Glisser horizontalement fait tourner le personnage. */
  rotatable?: boolean
  /** Affiché à la place du cadre quand l'exercice n'a pas d'animation (`null` : rien). Sans valeur : « Animation à venir ». */
  fallback?: ReactNode
  className?: string
}

const BACKGROUND = 'radial-gradient(75% 60% at 50% 42%, #2b2c31 0%, #17181c 100%)'
/** Au-delà, l'image fixe prend le relais ; la 3D la remplace si elle finit par arriver. */
const PATIENCE = 12_000
const NO_COLORS: Partial<Colors> = {}

const query = () => window.matchMedia('(prefers-reduced-motion: reduce)')
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => query().matches)
  useEffect(() => {
    const media = query(), update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

/** Trois images de l'exercice (départ, mi-course, fin) : pendant le chargement, ou si la 3D est impossible. */
function Poster({ src, playing }: { src: string; playing: boolean }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setStep((s) => (s + 1) % 4), 700)
    return () => window.clearInterval(id)
  }, [playing])
  const pose = step === 3 ? 1 : step
  return <div aria-hidden className="absolute inset-0" style={{ backgroundImage: `url("${src}")`, backgroundSize: '300% 100%', backgroundPosition: `${pose * 50}% 0` }} />
}

/** Affiche l'animation d'un exercice à partir de son nom. */
export default function ExerciseAnimation({
  exercise, size = '100%', colors = NO_COLORS, background = BACKGROUND, layer = 'muscles', playing, onPlayingChange, controls = true, rotatable = false, fallback, className = '',
}: ExerciseAnimationProps) {
  const visible = useRef(false)
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), player = useRef<Player | null>(null), drag = useRef<number | null>(null)
  const reduced = useReducedMotion()
  const [entry, setEntry] = useState<CatalogEntry | null | undefined>(undefined)
  const [near, setNear] = useState(false)
  const [state, setState] = useState<'loading' | 'ready' | 'still'>('loading')
  const [choice, setChoice] = useState<boolean | null>(null)
  const active = playing ?? choice ?? !reduced
  const { main, help, body, short } = colors
  const replaced = entry === null && fallback !== undefined
  const latest = useRef({ active, layer, colors })
  useEffect(() => { latest.current = { active, layer, colors } })

  // Quel exercice ?
  useEffect(() => {
    let alive = true
    import('./catalog').then((c) => { if (alive) setEntry(c.findAnimation(exercise) ?? null) }, () => { if (alive) setEntry(null) })
    return () => { alive = false }
  }, [exercise])

  // Rien n'est calculé tant que l'animation est loin de l'écran, et sa mémoire est rendue quand elle s'éloigne.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '250px' })
    const seen = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; player.current?.setVisible(e.isIntersecting) })
    watch.observe(el); seen.observe(el)
    return () => { watch.disconnect(); seen.disconnect() }
  }, [replaced])

  // La scène 3D.
  useEffect(() => {
    const el = canvas.current
    if (!near || !entry || !el) return
    const stop = new AbortController()
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    const fit = () => ({ w: Math.max(1, Math.round(el.clientWidth * scale)), h: Math.max(1, Math.round(el.clientHeight * scale)) })
    const still = () => { if (!stop.signal.aborted) setState('still') }
    const timer = window.setTimeout(still, PATIENCE)
    const resize = new ResizeObserver(() => { const { w, h } = fit(); player.current?.resize(w, h) })
    void (async () => {
      const { getStage } = await import('./engine/stage')
      const stage = await getStage()
      if (stop.signal.aborted) return
      const { w, h } = fit(); el.width = w; el.height = h
      const now = latest.current
      const p = await stage.open(entry.exercise, el, { colors: now.colors, layer: now.layer, still: !now.active, visible: visible.current, onFail: still, signal: stop.signal })
      if (stop.signal.aborted) { p.dispose(); return }
      player.current = p
      p.setVisible(visible.current); p.setLayer(latest.current.layer); p.setPlaying(latest.current.active)
      resize.observe(el)
      window.clearTimeout(timer)
      setState('ready')
    })().catch(still)
    return () => {
      stop.abort(); window.clearTimeout(timer); resize.disconnect()
      player.current?.dispose(); player.current = null
      setState('loading')
    }
  }, [near, entry])

  useEffect(() => { player.current?.setPlaying(active) }, [active])
  useEffect(() => { player.current?.setLayer(layer) }, [layer])
  useEffect(() => { player.current?.setColors(JSON.parse(JSON.stringify({ main, help, body, short })) as Partial<Colors>) }, [main, help, body, short])

  const toggle = () => { if (playing === undefined) setChoice(!active); onPlayingChange?.(!active) }
  const move = (e: PointerEvent) => {
    if (drag.current === null) return
    player.current?.orbit((drag.current - e.clientX) * 0.6); drag.current = e.clientX
  }
  const name = entry?.exercise.label ?? exercise

  if (replaced) return <>{fallback}</>
  return (
    <div
      ref={box}
      className={`relative overflow-hidden rounded ${className}`}
      style={{ width: size, maxWidth: '100%', aspectRatio: '4 / 5', background }}
      data-exercise-animation={entry === null ? 'missing' : state}
    >
      {entry === null
        ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-3 text-center text-sm text-slate-300">
            <span className="font-medium">{exercise}</span>
            <span className="text-xs text-slate-400">Animation à venir</span>
          </div>
        )
        : (
          <>
            <div role="img" aria-label={`${name} : démonstration du mouvement`} className="absolute inset-0">
              {entry?.poster && state !== 'ready' && <Poster src={entry.poster} playing={state === 'still' && active} />}
              <canvas
                ref={canvas}
                aria-hidden
                className={`absolute inset-0 h-full w-full ${rotatable ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''}`}
                style={{ visibility: state === 'ready' ? 'visible' : 'hidden' }}
                onPointerDown={rotatable ? (e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) } : undefined}
                onPointerMove={rotatable ? move : undefined}
                onPointerUp={rotatable ? () => { drag.current = null } : undefined}
                onPointerCancel={rotatable ? () => { drag.current = null } : undefined}
              />
            </div>
            {controls && (
              <button
                type="button"
                onClick={toggle}
                aria-label={active ? 'Mettre en pause' : 'Lire'}
                className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center text-white/70 hover:text-white"
              >
                {active ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
              </button>
            )}
          </>
        )}
    </div>
  )
}
