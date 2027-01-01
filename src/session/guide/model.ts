// Lecture d'une séance pour le programme guidé : uniquement des champs présents dans le snapshot envoyé au client.
import { BLOCK_LABEL, type BlockKind } from '../../domain/block'
import { CONTEXT_LABEL, contextOf } from '../../domain/blockContext'
import { paramsOf } from '../../domain/blockParams'
import { describeLine } from '../../domain/describe'
import { MODE_LABEL, modeOf } from '../../domain/modes'
import { absoluteLoadKg, prescriptionSchema, type Prescription, type ReferenceValue } from '../../domain/prescription'
import { MODALITY_LABEL } from '../../domain/recovery'
import type { Snapshot } from '../../domain/snapshot'
import type { SetRow } from '../api'
import { planOf, type Plan } from '../fields'

export type Fact = { label: string; value: string }
export type Item = {
  id: string
  /** Repère A1, A2… : bloc puis rang. */
  code: string
  name: string
  kind: string
  /** Nom anglais qui désigne l'animation ; `hasExercise` à faux pour une ligne libre ou de récupération. */
  exercise: string | null
  hasExercise: boolean
  exerciseId: string | null
  /** Quantité à faire (« 3 × 5 »), charge, puis le reste. */
  dose: string | null
  load: string | null
  facts: Fact[]
  /** Consigne d'une ligne libre, ou prescription illisible. */
  text: string | null
  hint: string | null
  plan: Plan | null
  /** Nombre de lignes de saisie : séries, ou tours du bloc quand la ligne n'a pas de séries. */
  rows: number
  restSeconds: number | null
}
export type Block = {
  id: string
  letter: string
  label: string
  /** Règle du bloc (« 12 min, le plus de tours possible »). */
  rule: string | null
  context: string | null
  /** Exercices enchaînés tour par tour. */
  grouped: boolean
  rounds: number
  restSeconds: number | null
  items: Item[]
}
export type View = { title: string; day: string | null; minutes: number | null; blocks: Block[]; total: number }

const fr = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',')
export function duration(s: number): string {
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60), r = Math.round(s % 60)
  return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`
}
const times = (n: number, what: string) => (n > 1 ? `${n} × ${what}` : what)
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`

function ruleOf(kind: BlockKind, raw: unknown): string | null {
  const p = paramsOf(raw), rounds = p.rounds ? plural(p.rounds, 'tour') : null
  const join = (...parts: (string | number | null | undefined | false)[]) => parts.filter(Boolean).join(', ') || null
  switch (kind) {
    case 'amrap': return p.minutes ? `${duration(p.minutes * 60)}, le plus de tours possible` : 'Durée non précisée'
    case 'emom': return join(p.intervalSeconds && `Départ toutes les ${duration(p.intervalSeconds)}`, p.minutes && `pendant ${duration(p.minutes * 60)}`) ?? 'Durée non précisée'
    case 'fortime': return join(rounds, 'le plus vite possible', p.capMinutes && `${duration(p.capMinutes * 60)} au maximum`)
    case 'circuit': return join(rounds, p.restSeconds && `${duration(p.restSeconds)} de repos entre les tours`)
    case 'interval': return join(rounds, p.workSeconds && `${duration(p.workSeconds)} de travail`, p.restSeconds && `${duration(p.restSeconds)} de repos`)
    default: return null
  }
}

function loadOf(load: Extract<Prescription, { mode: 'force' }>['load'] | undefined, refs: ReferenceValue[], each: string): string | null {
  if (!load) return null
  if (load.type === 'bodyweight') return 'Poids du corps'
  if (load.type === 'rpe_only') return 'Charge selon le RPE'
  const abs = absoluteLoadKg(load, refs)
  if (!abs) return load.type === 'percent_reference' ? `${fr(load.value)} % (charge à saisir)` : null
  return `${abs.estimated ? '≈ ' : ''}${fr(abs.kg)} kg${each}`
}

type Read = Pick<Item, 'dose' | 'load' | 'facts' | 'restSeconds'> & { text?: string; name?: string }
function read(rx: Prescription, raw: unknown, refs: ReferenceValue[], each: string, sided: boolean): Read {
  const facts: Fact[] = []
  const add = (label: string, value: string | number | undefined | null) => { if (value !== undefined && value !== null) facts.push({ label, value: typeof value === 'number' ? fr(value) : value }) }
  const side = sided ? ' par côté' : ''
  switch (rx.mode) {
    case 'force': {
      const reps = typeof rx.reps === 'number' ? `${rx.reps}` : `${rx.reps.min} à ${rx.reps.max}`
      add('RPE cible', rx.rpe); add('Tempo', rx.tempo); add('Repos', rx.restSeconds === undefined ? undefined : duration(rx.restSeconds))
      return { dose: `${rx.sets} × ${reps}${side}`, load: loadOf(rx.load, refs, each), facts, restSeconds: rx.restSeconds ?? null }
    }
    case 'puissance':
      add('Hauteur', rx.heightCm && `${rx.heightCm} cm`); add('Vitesse', rx.targetVelocity && `${fr(rx.targetVelocity)} m/s ou plus`)
      add('Perte de vitesse', rx.maxVelocityLossPercent && `${rx.maxVelocityLossPercent} % au plus`); add('RPE cible', rx.rpe); add('Repos', duration(rx.restSeconds))
      return { dose: `${rx.sets} × ${rx.reps}${rx.unit === 'contacts' ? ' contacts' : ''}${side}`, load: loadOf(rx.load, refs, each), facts, restSeconds: rx.restSeconds }
    case 'course': {
      // describeCourse sépare la cible, l'intensité et la récupération : une seule source pour ces textes.
      const parts = (describeLine(raw, refs) ?? '').split('  ·  '), target = parts[0].replace(/^\d+×/, '')
      if (rx.intensity) add('Intensité', parts[1])
      if (rx.recovery) add('Récupération', parts[parts.length - 1].replace(/^récup /, ''))
      return { dose: times(rx.repeats, target), load: null, facts, restSeconds: rx.recovery?.durationSeconds ?? null }
    }
    case 'conditioning': {
      const q = rx.quantity
      const dose = rx.quantityKind === 'seconds' ? duration(q) : `${q} ${{ reps: 'rép.', meters: 'm', calories: 'cal' }[rx.quantityKind]}`
      add('RPE cible', rx.rpe)
      return { dose: dose + side, load: rx.loadKg === undefined ? null : `${fr(rx.loadKg)} kg${each}`, facts, restSeconds: null }
    }
    case 'mobilite': {
      const dose = [rx.durationSeconds && duration(rx.durationSeconds), rx.reps && `${rx.reps} rép.`, rx.breaths && `${rx.breaths} respirations`].filter(Boolean).join(', ')
      // « Les deux côtés » : la quantité vaut pour chaque côté (même règle que mobilitySeconds).
      const where = { both: ' par côté', left: ', côté gauche', right: ', côté droit' }[rx.side]
      return { dose: dose ? dose + where : { both: 'Les deux côtés', left: 'Côté gauche', right: 'Côté droit' }[rx.side], load: null, facts, restSeconds: null }
    }
    case 'recuperation':
      add('RPE', rx.maxRpe && `${fr(rx.maxRpe)} au plus`); add('Température', rx.temperatureC === undefined ? undefined : `${fr(rx.temperatureC)} °C`)
      return { dose: times(rx.rounds, `${fr(rx.roundMinutes)} min`), load: null, facts, restSeconds: null, name: MODALITY_LABEL[rx.modality] }
    case 'libre':
      add('RPE cible', rx.targetRpe)
      return { dose: rx.durationMinutes ? `${fr(rx.durationMinutes)} min` : null, load: null, facts, restSeconds: null, text: rx.instruction, name: 'Consigne' }
  }
}

export function viewOf(snapshot: Snapshot, scheduledOn: string | null): View {
  const refs: ReferenceValue[] = snapshot.references.map((r) => ({ id: r.id, value: r.value, unit: r.unit ?? '', measuredOn: r.measuredOn, method: r.method as ReferenceValue['method'] }))
  // Un bloc laissé vide dans le builder n'a rien à montrer au client.
  const blocks = snapshot.blocks.filter((b) => b.lines.length > 0).map((b, i): Block => {
    const letter = String.fromCharCode(65 + (i % 26)), params = paramsOf(b.params)
    const context = contextOf(b.params)
    const grouped = b.lines.length > 1 && (b.kind === 'superset' || b.kind === 'circuit' || b.kind === 'emom' || b.kind === 'amrap' || b.kind === 'fortime')
    const items = b.lines.map((l, k): Item => {
      const rx = prescriptionSchema.safeParse(l.prescription), mode = modeOf(l.prescription)
      const each = l.loadBasis === 'per_hand' ? ' par haltère' : ''
      const r: Read = rx.success ? read(rx.data, l.prescription, refs, each, !!l.unilateral) : { dose: null, load: null, facts: [], restSeconds: null, text: 'Prescription non lisible : demandez le détail à votre coach.' }
      const base = planOf(l.prescription, refs)
      const plan = base && each ? { ...base, fields: base.fields.map((f) => (f.key === 'loadKg' ? { ...f, unit: 'kg par haltère' } : f)) } : base
      return {
        id: l.id, code: `${letter}${k + 1}`, name: l.nameFr ?? l.name ?? r.name ?? MODE_LABEL[mode], kind: MODE_LABEL[mode],
        exercise: l.name, hasExercise: !!l.exerciseId, exerciseId: l.exerciseId,
        dose: r.dose, load: r.load, facts: r.facts, text: r.text ?? null, hint: plan?.hint ?? null, plan,
        rows: plan ? (plan.sets === 1 && (b.kind === 'circuit' || b.kind === 'fortime') ? params.rounds ?? 1 : plan.sets) : 0,
        restSeconds: r.restSeconds,
      }
    })
    return { id: b.id, letter, label: BLOCK_LABEL[b.kind], rule: ruleOf(b.kind, b.params), context: context ? CONTEXT_LABEL[context] : null, grouped, rounds: Math.max(0, ...items.map((x) => x.rows)), restSeconds: params.restSeconds ?? null, items }
  })
  const date = scheduledOn ?? snapshot.workout.scheduledOn
  return {
    title: snapshot.workout.title,
    day: date ? new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : null,
    minutes: snapshot.workout.plannedMinutes, blocks, total: blocks.flatMap((b) => b.items).reduce((n, x) => n + x.rows, 0),
  }
}

export const savedOf = (sets: SetRow[], id: string, index: number) => sets.find((s) => s.lineId === id && s.setIndex === index)
export const isDone = (sets: SetRow[], x: Item) => x.rows > 0 && countDone(sets, x) >= x.rows
/** Lignes prescrites déjà validées (les séries ajoutées ne comptent pas). */
export const countDone = (sets: SetRow[], x: Item) => sets.filter((s) => s.lineId === x.id && s.setIndex <= x.rows).length
/** Dose d'une seule série : « 3 × 5 par côté » devient « 5 rép. par côté ». */
export const doseOfSet = (x: Item) => x.dose?.replace(/^\d+ × /, '').replace(/^(\d+(?: à \d+)?)(?= par côté|$)/, '$1 rép.') ?? null
