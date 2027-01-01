import { addDays, diffDays, mondayOf, parseISO } from '../lib/week.ts'

/** Un exercice sur une séance (vue exercise_session_metrics), séries de travail seulement. */
export type MovementRow = {
  exerciseId: string
  /** Nom anglais : il désigne l'image du geste. */
  name: string | null
  label: string
  movement: string | null
  assignmentId: string
  performedAt: string
  /** Date locale (AAAA-MM-JJ). */
  day: string
  bodyweight: boolean
  loadBasis: 'total' | 'per_hand' | null
  maxReps: number | null
  /** Meilleur max estimé de la séance. `low` : issu d'une série de plus de 10 répétitions. */
  e1rm: { kg: number; loadKg: number; low: boolean } | null
  /** Meilleur max estimé des séries de 10 répétitions ou moins. */
  reliable: { kg: number; loadKg: number } | null
  volumeSets: number
  primary: string[]
  secondary: string[]
  tonnageKg: number | null
  workingSets: number
  /** Séries dont la charge est connue. */
  tonnageSets: number
}

/** Une séance réalisée (vue athlete_session_log). */
export type SessionRow = {
  assignmentId: string
  day: string
  quality: string | null
  workingSets: number
  ratedSets: number
}

export type Point = { assignmentId: string; day: string; kg: number; loadKg: number; low: boolean }
export type Movement = {
  exerciseId: string
  name: string | null
  label: string
  /** `null` : ni famille de mouvement ni muscle renseigné. */
  group: Group | null
  perHand: boolean
  points: Point[]
  /** Gain de la première à la dernière séance, en %. */
  gain: number
}
export type Group = 'upper' | 'lower'
/** Chaînes vides : non renseigné. */
export type NextBlock = { theme: string; period: string }
export type ReportModel = {
  athlete: string
  from: string
  to: string
  weeks: number
  sessions: { total: number; byQuality: { quality: string | null; count: number }[] }
  /** Jours avec au moins une séance, et le type de chacune. */
  calendar: { day: string; qualities: (string | null)[] }[]
  medianGain: number | null
  /** Mouvement au plus fort gain : max estimé le plus haut, et valeur de départ. */
  highlight: { label: string; peakKg: number; startKg: number; perHand: boolean } | null
  movements: Movement[]
  /** Mouvements chargés faits une seule fois : aucune progression mesurable. */
  single: string[]
  /** Exercices jamais chargés et hors poids du corps connu (gainage, bande élastique…). */
  unloaded: string[]
  bodyweight: { label: string; first: number; last: number; sessions: number }[]
  volume: { weeks: { monday: string; tonnes: number; sessions: number }[]; meanTonnes: number | null; notes: string[] }
  zones: { label: string; sets: number }[]
  nextBlock: NextBlock
  strengths: string[]
  toImprove: string[]
  footnotes: string[]
}

/** Repère courant en séries par muscle et par semaine, issu de travaux sur l'hypertrophie. */
export const LANDMARK = 10
/** Variation en deçà de laquelle un mouvement est dit stable (décision du 01/01/2027). */
const STABLE = 2.5
/** Écart de gain médian, en points, à partir duquel un groupe est dit plus lent. */
const SLOWER = 5

const ZONES: [string, string[]][] = [
  ['Tronc', ['abs', 'obliques', 'transverse', 'lower_back']],
  ['Fessiers / ischios', ['glutes', 'hamstrings']],
  ['Dos', ['lats', 'upper_back', 'traps']],
  ['Pectoraux', ['chest', 'serratus']],
  ['Quadriceps', ['quadriceps']],
  ['Triceps', ['triceps']],
  ['Épaules', ['front_delts', 'side_delts', 'rear_delts', 'rotator_cuff']],
  ['Biceps', ['biceps']],
  ['Mollets', ['calves']],
]
/** Affichées seulement si elles ont été travaillées. */
const EXTRA_ZONES: [string, string[]][] = [
  ['Hanches', ['abductors', 'adductors', 'hip_flexors', 'hip_rotators']],
  ['Avant-bras', ['forearms']],
  ['Cou', ['neck']],
  ['Corps entier', ['full_body']],
]
const GROUP_OF: Record<string, Group> = {
  horizontal_push: 'upper', vertical_push: 'upper', horizontal_pull: 'upper', vertical_pull: 'upper',
  arm_isolation: 'upper', shoulder_accessory: 'upper',
  squat: 'lower', lunge: 'lower', hinge: 'lower', calf_ankle: 'lower',
}
/** Familles mixtes (haltérophilie, sauts, portés, gainage…) : le côté où se trouvent la majorité des muscles principaux. */
const LOWER_MUSCLES = ['quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors', 'hip_flexors', 'hip_rotators']
export function groupOf(movement: string | null, primary: string[]): Group | null {
  const known = movement ? GROUP_OF[movement] : undefined
  if (known) return known
  const named = primary.filter((m) => m !== 'full_body')
  const low = named.filter((m) => LOWER_MUSCLES.includes(m)).length
  if (named.length > 0 && low * 2 !== named.length) return low * 2 > named.length ? 'lower' : 'upper'
  if (movement === 'core' || movement === 'carry') return 'upper'
  return movement ? 'lower' : named.length > 0 ? 'upper' : null
}
export const GROUP_LABEL: Record<Group, string> = { upper: 'Haut du corps', lower: 'Bas du corps' }

const NB = '\u00a0'
export const num = (n: number, digits = 1): string =>
  (Math.round(n * 10 ** digits) / 10 ** digits).toLocaleString('fr-FR', { maximumFractionDigits: digits }).replace('-', '−').replace(/\s/g, NB)
export const signed = (n: number): string => {
  const r = Math.round(n)
  return `${r > 0 ? '+' : ''}${num(r, 0)}${NB}%`
}
const range = (a: number, b: number): string =>
  Math.round(a) === Math.round(b) ? signed(a) : `${Math.round(a) > 0 ? '+' : ''}${num(a, 0)} à ${signed(b)}`
const enumerate = (l: string[]): string => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}`)
const plural = (n: number, one: string, many = `${one}s`): string => `${n}${NB}${n > 1 ? many : one}`
export const kgUnit = (perHand: boolean): string => (perHand ? 'kg/haltère' : 'kg')
/** « Presse (machine) » → « Presse », sauf si deux mouvements de l'athlète deviendraient identiques. */
function shortLabels(rows: MovementRow[]): Map<string, string> {
  const cut = (s: string): string => s.replace(/\s*\([^()]*\)\s*$/, '') || s
  const owners = new Map<string, Set<string>>()
  for (const r of rows) owners.set(cut(r.label), (owners.get(cut(r.label)) ?? new Set()).add(r.exerciseId))
  return new Map(rows.map((r) => [r.exerciseId, owners.get(cut(r.label))!.size === 1 ? cut(r.label) : r.label]))
}
const lower = (s: string, i: number): string => (i === 0 ? s : s[0].toLowerCase() + s.slice(1))
const shortDay = (iso: string): string => { const d = parseISO(iso); return `${d.getDate()}/${d.getMonth() + 1}` }

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const s = [...values].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

function movementOf(rows: MovementRow[]): { movement: Movement | null; otherBasis: boolean } {
  const last = rows[rows.length - 1]
  const loaded = rows.filter((r) => r.e1rm)
  const basis = loaded[loaded.length - 1]?.loadBasis ?? null
  // Une charge saisie par haltère ne se compare pas à une charge totale : on garde la base la plus récente.
  const same = loaded.filter((r) => r.loadBasis === basis)
  const reliable = same.filter((r) => r.reliable)
  const points: Point[] = (reliable.length >= 2 ? reliable : same).map((r) => {
    const v = reliable.length >= 2 ? { ...r.reliable!, low: false } : r.e1rm!
    return { assignmentId: r.assignmentId, day: r.day, kg: v.kg, loadKg: v.loadKg, low: v.low }
  })
  const otherBasis = same.length < loaded.length
  if (points.length < 2) return { movement: null, otherBasis }
  return {
    otherBasis,
    movement: {
      exerciseId: last.exerciseId, name: last.name, label: last.label,
      group: groupOf(last.movement, last.primary), perHand: basis === 'per_hand', points,
      gain: (points[points.length - 1].kg / points[0].kg - 1) * 100,
    },
  }
}

/** Séries par zone : 1 si un muscle de la zone est principal, 0,5 s'il est secondaire. Une série compte une fois par zone. */
function zonesOf(rows: MovementRow[], weeks: number): { label: string; sets: number; main: boolean }[] {
  const sum = (muscles: string[]): number => rows.reduce((n, r) =>
    n + r.volumeSets * (r.primary.some((m) => muscles.includes(m)) ? 1 : r.secondary.some((m) => muscles.includes(m)) ? 0.5 : 0), 0) / weeks
  return [
    ...ZONES.map(([label, m]) => ({ label, sets: sum(m), main: true })),
    ...EXTRA_ZONES.map(([label, m]) => ({ label, sets: sum(m), main: false })).filter((z) => z.sets > 0),
  ].sort((a, b) => b.sets - a.sets)
}

export function buildReport(input: { athlete: string; from: string; to: string; sessions: SessionRow[]; rows: MovementRow[]; nextBlock?: NextBlock }): ReportModel {
  const { athlete, from, to } = input
  const inside = (r: { day: string }): boolean => r.day >= from && r.day <= to
  const sessions = input.sessions.filter(inside)
  const rows = input.rows.filter(inside).sort((a, b) => a.performedAt.localeCompare(b.performedAt))

  const labels = shortLabels(rows)
  for (const [i, r] of rows.entries()) rows[i] = { ...r, label: labels.get(r.exerciseId)! }

  const byExercise = new Map<string, MovementRow[]>()
  for (const r of rows) byExercise.set(r.exerciseId, [...(byExercise.get(r.exerciseId) ?? []), r])

  const movements: Movement[] = []
  const single: string[] = []
  const unloaded: string[] = []
  let missing = 0
  const bodyweight: ReportModel['bodyweight'] = []
  const otherBasis: string[] = []
  for (const list of byExercise.values()) {
    const label = list[list.length - 1].label
    const r = movementOf(list)
    if (r.otherBasis) otherBasis.push(label)
    if (r.movement) movements.push(r.movement)
    else if (list.some((x) => x.e1rm)) single.push(label)
    const known = list.filter((x) => !x.bodyweight)
    // Charge oubliée : l'exercice en a déjà reçu une sur la période. Sinon, il se fait peut-être sans charge.
    if (known.some((x) => x.tonnageSets > 0)) missing += known.reduce((n, x) => n + x.workingSets - x.tonnageSets, 0)
    else if (known.length > 0) unloaded.push(label)
    const reps = list.filter((x) => x.bodyweight && x.maxReps !== null)
    if (reps.length > 0) bodyweight.push({ label, first: reps[0].maxReps!, last: reps[reps.length - 1].maxReps!, sessions: reps.length })
  }
  movements.sort((a, b) => b.gain - a.gain || b.points.length - a.points.length || a.label.localeCompare(b.label, 'fr'))
  single.sort((a, b) => a.localeCompare(b, 'fr'))
  unloaded.sort((a, b) => a.localeCompare(b, 'fr'))

  const qualities = new Map<string | null, number>()
  for (const s of sessions) qualities.set(s.quality, (qualities.get(s.quality) ?? 0) + 1)

  // Volume hebdomadaire
  const volumeWeeks: ReportModel['volume']['weeks'] = []
  for (let m = mondayOf(from); m <= to; m = addDays(m, 7)) {
    volumeWeeks.push({
      monday: m,
      tonnes: rows.filter((r) => mondayOf(r.day) === m).reduce((n, r) => n + (r.tonnageKg ?? 0), 0) / 1000,
      sessions: sessions.filter((s) => mondayOf(s.day) === m).length,
    })
  }
  const total = volumeWeeks.reduce((n, w) => n + w.tonnes, 0)
  const notes: string[] = []
  const first = volumeWeeks[0]
  const lastWeek = volumeWeeks[volumeWeeks.length - 1]
  const empty = volumeWeeks.filter((w) => w.sessions === 0)
  if (sessions.length > 0) {
    if (volumeWeeks.length > 1 && first.sessions === 1) notes.push(`1re${NB}semaine${NB}: une seule séance.`)
    if (volumeWeeks.length > 1 && lastWeek.sessions === 1) notes.push(`Dernière semaine${NB}: une seule séance.`)
    if (empty.length > 0) notes.push(`Sans séance${NB}: ${empty.length > 4 ? plural(empty.length, 'semaine') : enumerate(empty.map((w) => shortDay(w.monday)))}.`)
  }

  const weeks = Math.max(1, Math.round((diffDays(from, to) + 1) / 7))
  const zones = zonesOf(rows, volumeWeeks.length)
  const calendar = new Map<string, (string | null)[]>()
  for (const s of [...sessions].sort((a, b) => a.day.localeCompare(b.day))) calendar.set(s.day, [...(calendar.get(s.day) ?? []), s.quality])

  const model: ReportModel = {
    athlete, from, to, weeks,
    sessions: {
      total: sessions.length,
      byQuality: [...qualities].map(([quality, count]) => ({ quality, count })).sort((a, b) => b.count - a.count),
    },
    calendar: [...calendar].map(([day, qualities]) => ({ day, qualities })),
    medianGain: median(movements.map((m) => m.gain)),
    highlight: movements[0] ? {
      label: movements[0].label, perHand: movements[0].perHand,
      peakKg: Math.max(...movements[0].points.map((p) => p.kg)), startKg: movements[0].points[0].kg,
    } : null,
    movements, single, unloaded, bodyweight,
    volume: { weeks: volumeWeeks, meanTonnes: total > 0 ? total / volumeWeeks.length : null, notes },
    zones: zones.map(({ label, sets }) => ({ label, sets })),
    nextBlock: input.nextBlock ?? { theme: '', period: '' }, strengths: [], toImprove: [], footnotes: [],
  }
  analyse(model, zones, sessions, missing)
  model.footnotes = footnotes(movements, otherBasis)
  return model
}

/** Textes d'analyse : chaque phrase vient d'une règle sur les chiffres du rapport, jamais d'une interprétation médicale. */
function analyse(m: ReportModel, zones: ReturnType<typeof zonesOf>, sessions: SessionRow[], missing: number): void {
  const { strengths, toImprove } = m
  const groups = (['upper', 'lower'] as Group[]).map((g) => {
    const list = m.movements.filter((x) => x.group === g)
    return { g, list, median: median(list.map((x) => x.gain)) ?? 0 }
  }).filter((x) => x.list.length >= 2).sort((a, b) => b.median - a.median)
  const spread = (l: Movement[]): string => range(Math.min(...l.map((x) => x.gain)), Math.max(...l.map((x) => x.gain)))

  // Progression
  const best = groups.find((x) => x.median > STABLE)
  if (best) {
    const up = best.list.filter((x) => x.gain > STABLE)
    strengths.push(`${GROUP_LABEL[best.g]}${NB}: ${spread(up)} sur ${up.length === best.list.length ? `les ${plural(up.length, 'mouvement suivi', 'mouvements suivis')}` : `${up.length} des ${plural(best.list.length, 'mouvement suivi', 'mouvements suivis')}`}.`)
  } else if (m.movements[0]?.gain > STABLE) {
    const x = m.movements[0]
    strengths.push(`${x.label}${NB}: ${signed(x.gain)} (${num(x.points[0].kg)} → ${num(x.points[x.points.length - 1].kg)}${NB}${kgUnit(x.perHand)}).`)
  }
  const reps = m.bodyweight.filter((b) => b.sessions > 1 && b.last > b.first).sort((a, b) => b.last - b.first - (a.last - a.first))[0]
  if (reps) strengths.push(`${reps.label}${NB}: de ${reps.first} à ${plural(reps.last, 'répétition')} sur une série.`)

  // Régularité
  const active = m.volume.weeks.filter((w) => w.sessions > 0).length
  const count = m.volume.weeks.length
  const regular = count >= 3 && active / count >= 0.8
  if (regular) strengths.push(`Régularité${NB}: ${plural(sessions.length, 'séance')} en ${plural(m.weeks, 'semaine')}, ${active === count ? 'sans semaine vide' : `${active} semaines actives sur ${count}`}.`)
  const covered = zones.filter((z) => z.main && z.sets >= LANDMARK)
  if (covered.length > 0) strengths.push(`${enumerate(covered.map((z, i) => lower(z.label, i)))}${NB}: au moins ${LANDMARK} séries par semaine en moyenne.`)

  // À travailler
  const slow = groups.length === 2 && groups[0].median - groups[1].median >= SLOWER ? groups[1] : null
  if (slow) {
    const low = [...slow.list].sort((a, b) => a.gain - b.gain).slice(0, 3)
    toImprove.push(`${GROUP_LABEL[slow.g]} plus lent${NB}: ${enumerate(low.map((x) => `${x.label} ${signed(x.gain)}`))}.`)
  }
  const said = new Set(slow ? [...slow.list].sort((a, b) => a.gain - b.gain).slice(0, 3).map((x) => x.exerciseId) : [])
  const down = m.movements.filter((x) => x.gain < -STABLE && !said.has(x.exerciseId)).reverse().slice(0, 3)
  if (down.length > 0) toImprove.push(`En baisse${NB}: ${enumerate(down.map((x) => `${x.label} ${signed(x.gain)}`))}.`)
  if (zones.some((z) => z.sets > 0)) {
    const under = zones.filter((z) => z.main && z.sets < LANDMARK).slice(-4)
    const none = under.filter((z) => z.sets === 0)
    const some = under.filter((z) => z.sets > 0)
    if (some.length > 0) {
      const [lo, hi] = [num(some[some.length - 1].sets), num(some[0].sets)]
      toImprove.push(`${enumerate(some.map((z, i) => lower(z.label, i)))}${NB}: ${lo === hi ? lo : `${lo} à ${hi}`} ${some[0].sets >= 2 ? 'séries' : 'série'} par semaine, sous les ${LANDMARK} séries habituellement visées pour faire progresser un muscle.`)
    }
    if (none.length > 0) toImprove.push(`Aucune série${NB}: ${enumerate(none.map((z, i) => lower(z.label, i)))}.`)
  }
  if (count >= 3 && !regular && sessions.length > 0) toImprove.push(`Régularité${NB}: ${plural(count - active, 'semaine')} sans séance sur ${count}.`)
  const sets = sessions.reduce((n, s) => n + s.workingSets, 0)
  const rated = sessions.reduce((n, s) => n + s.ratedSets, 0)
  if (missing > 0) toImprove.push(`Saisir la charge à chaque série${NB}: elle manque sur ${plural(missing, 'série')}.`)
  if (sets > 0 && rated / sets < 0.8) toImprove.push(`Noter l’effort (RPE) à chaque série pour un suivi plus précis${NB}: ${rated === 0 ? 'aucune série notée pour l’instant' : `fait sur ${num((rated / sets) * 100, 0)}${NB}% des séries`}.`)
}

function footnotes(movements: Movement[], otherBasis: string[]): string[] {
  const out = ['Max estimé (e1RM)' + NB + ': calculé à partir de la charge et des répétitions de chaque séance (formule d’Epley). C’est une estimation, pas un test de 1RM.']
  if (movements.some((m) => m.points.some((p) => p.low))) out.push('Point creux' + NB + ': série de plus de 10 répétitions, estimation moins fiable.')
  if (movements.some((m) => m.perHand)) out.push('kg/haltère' + NB + ': charge d’un seul haltère.')
  for (const m of movements) {
    const [a, b] = [m.points[0].loadKg, m.points[m.points.length - 1].loadKg]
    if (m.gain < -STABLE && b < a) out.push(`${m.label}${NB}: charge réduite de ${num(a)} à ${num(b)}${NB}${kgUnit(m.perHand)} sur la période.`)
  }
  if (otherBasis.length > 0) out.push(`${enumerate(otherBasis)}${NB}: seules les séances saisies de la même façon (au total ou par haltère) sont comparées.`)
  return out
}

/** Texte d'un champ → phrases : une par ligne, sans ligne vide ni puce recopiée. */
export const toItems = (text: string): string[] =>
  text.split('\n').map((l) => l.replace(/^\s*[•●\-–*]\s+/, '').trim()).filter(Boolean)

const safe = (s: string): string => s.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim()
export const reportFileName = (athlete: string, from: string, to: string): string => `Rapport - ${safe(athlete)} - ${from} au ${to}.pdf`
/** Deux athlètes du même nom : le second reçoit un numéro, aucun fichier n'est écrasé. */
export function uniqueNames(names: string[]): string[] {
  const seen = new Map<string, number>()
  return names.map((n) => {
    const k = n.toLowerCase()
    const c = (seen.get(k) ?? 0) + 1
    seen.set(k, c)
    return c === 1 ? n : n.replace(/(\.\w+)$/, ` (${c})$1`)
  })
}
export const MAX_WEEKS = 26
