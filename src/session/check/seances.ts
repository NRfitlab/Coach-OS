// Séances fictives : mêmes structures que `assignments.snapshot`, exercices de la bibliothèque commune.
import { SnapshotSchema, type Snapshot } from '../../domain/snapshot'

const RM = '00000000-0000-4000-8000-000000000001', MAS = '00000000-0000-4000-8000-000000000002', LOST = '00000000-0000-4000-8000-00000000dead'
type Extra = { perHand?: boolean; sided?: boolean }
let n = 0
const line = (name: string | null, nameFr: string | null, prescription: unknown, o: Extra = {}) => { const id = `l${++n}`; return { id, exerciseId: name ? `e-${id}` : null, name, nameFr, loadBasis: o.perHand ? 'per_hand' : 'total', unilateral: !!o.sided, prescription } }
const block = (kind: string, lines: unknown[], params: unknown = null) => ({ id: `b${++n}`, kind, params, lines })
const session = (title: string, scheduledOn: string | null, quality: string | null, plannedMinutes: number | null, blocks: unknown[]): Snapshot => SnapshotSchema.parse({
  v: 1, builtAt: '2027-01-04T08:00:00Z', workout: { title, scheduledOn, quality, plannedMinutes }, blocks,
  references: [{ id: RM, kind: 'one_rm', exerciseId: null, value: 140, unit: 'kg', measuredOn: '2026-12-01', method: 'direct_test' }, { id: MAS, kind: 'mas', exerciseId: null, value: 16, unit: 'km/h', measuredOn: '2026-12-05', method: 'estimated' }],
})
const kg = (value: number) => ({ type: 'kg', value }), percent = (value: number, referenceId = RM) => ({ type: 'percent_reference', value, referenceId })
const force = (sets: number, reps: unknown, load: unknown, more = {}) => ({ mode: 'force', sets, reps, load, ...more })
const cond = (quantityKind: string, quantity: number, more = {}) => ({ mode: 'conditioning', quantityKind, quantity, ...more })

export type SessionKey = 'courte' | 'longue' | 'vide'
export const SESSIONS: Record<SessionKey, { label: string; snapshot: Snapshot }> = {
  courte: { label: 'Courte', snapshot: session('Force bas du corps', '2027-01-05', 'strength', 35, [
    block('straight', [line('Back squat', 'Squat arrière (barre sur le dos)', force(3, 5, percent(80), { rpe: 8, restSeconds: 180 }))]),
    block('straight', [line('Romanian deadlift', 'Soulevé de terre roumain', force(3, 8, kg(80), { rpe: 7, tempo: '3-1-1-0', restSeconds: 120 })), line('Plank', 'Gainage ventral (planche)', cond('seconds', 45))]),
  ]) },
  longue: { label: 'Longue', snapshot: session('Préparation HYROX : force, circuit et course à allure spécifique', '2027-01-09', 'conditioning', 95, [
    block('warmup', [line("World's greatest stretch", 'Meilleur étirement du monde', { mode: 'mobilite', durationSeconds: 60, side: 'both' }), line('Couch stretch', 'Étirement du canapé', { mode: 'mobilite', breaths: 8, side: 'left' }), line('Easy run', 'Course facile', { mode: 'course', repeats: 1, target: { type: 'duration_s', value: 480 }, intensity: { unit: 'percent_mas', value: 60, referenceId: MAS } })], { context: 'pre' }),
    block('straight', [line('Back squat', 'Squat arrière (barre sur le dos)', force(5, 5, percent(82.5), { rpe: 8.5, tempo: '3-1-X-1', restSeconds: 180 })), line('Box jump', 'Saut sur box', { mode: 'puissance', sets: 4, reps: 3, unit: 'contacts', heightCm: 60, restSeconds: 90 })]),
    block('superset', [line('Incline bench press', 'Développé incliné', force(4, { min: 8, max: 10 }, kg(62.5), { rpe: 8 })), line('Barbell row', 'Rowing barre', force(4, 10, kg(60), { restSeconds: 90 }))]),
    block('circuit', [line('Bulgarian split squat', 'Squat bulgare', cond('reps', 10, { loadKg: 16 }), { perHand: true, sided: true }), line('Kettlebell swing', 'Balancé de kettlebell', cond('reps', 15, { loadKg: 24, rpe: 7 })), line('Plank', 'Gainage ventral (planche)', cond('seconds', 60))], { rounds: 3, restSeconds: 90 }),
    block('amrap', [line('Row ergometer', 'Rameur (ergomètre)', cond('meters', 250)), line('Burpee', 'Burpee', cond('reps', 12)), line('Pull-up', 'Traction pronation', cond('reps', 6))], { minutes: 12 }),
    block('interval', [line('Interval run', 'Course en fractionné', { mode: 'course', repeats: 6, target: { type: 'distance_m', value: 400 }, intensity: { unit: 'pace_s_per_km', value: 225 }, recovery: { kind: 'ef', durationSeconds: 90 } })]),
    block('cooldown', [line(null, null, { mode: 'recuperation', modality: 'easy_bike', rounds: 1, roundMinutes: 10, maxRpe: 3 }), line(null, null, { mode: 'libre', instruction: 'Marchez jusqu’au retour au calme de la respiration, buvez, puis étirez doucement les mollets et les hanches sans chercher l’amplitude maximale.', durationMinutes: 5 })]),
  ]) },
  vide: { label: 'Champs vides', snapshot: session('Séance libre', null, null, null, [
    block('amrap', [line('Burpee', 'Burpee', cond('reps', 10)), line('Exercice maison sans animation', null, cond('calories', 12))]),
    block('straight', [line('Back squat', 'Squat arrière (barre sur le dos)', force(3, 5, percent(80, LOST))), line('Pull-up', 'Traction pronation', force(3, 6, { type: 'rpe_only' })), line('Couch stretch', 'Étirement du canapé', { mode: 'mobilite', side: 'both' })]),
    block('cooldown', [line(null, null, { mode: 'libre', instruction: 'Au choix.' }), line('Plank', 'Gainage ventral (planche)', { mode: 'ancien-format' })]),
  ]) },
}
