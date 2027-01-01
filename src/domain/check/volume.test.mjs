import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lastMondays, setsByMuscle, tonnageByExercise } from '../volume.ts'

const row = (o = {}) => ({
  exerciseId: 'sq', label: 'Squat', day: '2026-12-30', volumeSets: 4, primary: ['quadriceps'], secondary: ['glutes'],
  workingSets: 4, tonnageKg: 2000, tonnageSets: 4, ...o,
})
const weeks = lastMondays('2027-01-03', 2)

test('semaines du lundi, passage d’année compris', () => {
  assert.deepEqual(weeks, ['2026-12-21', '2026-12-28'])
  assert.deepEqual(lastMondays('2027-01-04', 1), ['2027-01-04'])
})
test('principal 1, secondaire 0,5, cumul entre exercices', () => {
  const r = setsByMuscle([row(), row({ exerciseId: 'ht', day: '2027-01-03', volumeSets: 3, primary: ['glutes'], secondary: ['hamstrings'] })], weeks)
  assert.deepEqual(Object.fromEntries(r.map((x) => [x.muscle, x.weeks])), { glutes: [0, 5], quadriceps: [0, 4], hamstrings: [0, 1.5] })
})
test('muscle cité deux fois compté une seule fois ; hors période et puissance ignorés', () => {
  const r = setsByMuscle([row({ secondary: ['quadriceps'] }), row({ day: '2026-12-20' }), row({ volumeSets: 0 })], weeks)
  assert.deepEqual(r, [{ muscle: 'quadriceps', weeks: [0, 4] }])
})
test('tonnage : cumul par semaine, semaine partielle signalée, poids du corps absent', () => {
  const r = tonnageByExercise([
    row(), row({ day: '2026-12-29', tonnageKg: 500, tonnageSets: 1 }), row({ day: '2026-12-22', tonnageKg: 100 }),
    row({ exerciseId: 'pu', label: 'Traction', tonnageKg: null, tonnageSets: 0 }),
  ], weeks)
  assert.deepEqual(r, [{ exerciseId: 'sq', label: 'Squat', weeks: [{ kg: 100, partial: false }, { kg: 2500, partial: true }] }])
})
test('séance sans aucune charge la même semaine : tonnage partiel', () => {
  const r = tonnageByExercise([row(), row({ tonnageKg: null, tonnageSets: 0 })], weeks)
  assert.deepEqual(r[0].weeks[1], { kg: 2000, partial: true })
})
