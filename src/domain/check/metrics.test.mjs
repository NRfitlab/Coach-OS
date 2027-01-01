import assert from 'node:assert/strict'
import { test } from 'node:test'
import { summarizeByExercise } from '../metrics.ts'

const line = (id, exerciseId, nameFr) => ({ id, exerciseId, name: null, nameFr })
const set = (lineId, setIndex, o = {}) => ({
  lineId, setIndex, isWorking: true, loadKg: null, reps: 5, bodyweight: false, e1rmKg: null, lowReliability: false, tonnageKg: null, ...o,
})

test('deux lignes du même exercice : un seul bilan, meilleur e1RM et sa série', () => {
  const [s, ...rest] = summarizeByExercise([line('a', 'sq', 'Squat'), line('b', 'sq', 'Squat')], [
    set('a', 1, { loadKg: 100, e1rmKg: 116.67, tonnageKg: 500 }),
    set('b', 1, { loadKg: 90, reps: 10, e1rmKg: 120, tonnageKg: 900 }),
  ])
  assert.equal(rest.length, 0)
  assert.deepEqual(s.best, { kg: 120, loadKg: 90, reps: 10, lowReliability: false })
  assert.equal(s.tonnageKg, 1400)
  assert.equal(s.workingSets, 2)
})

test('échauffement exclu, charge manquante comptée sans être inventée', () => {
  const [s] = summarizeByExercise([line('w', 'sq', 'Squat'), line('a', 'sq', 'Squat')], [
    set('w', 1, { isWorking: false, loadKg: 60 }),
    set('a', 1, { loadKg: 100, e1rmKg: 116.67, tonnageKg: 500 }),
    set('a', 2),
  ])
  assert.equal(s.workingSets, 2)
  assert.equal(s.tonnageSets, 1)
  assert.equal(s.tonnageKg, 500)
})

test('poids du corps : répétitions seules', () => {
  const [s] = summarizeByExercise([line('a', 'pu', 'Traction')], [set('a', 1, { bodyweight: true }), set('a', 2, { bodyweight: true, reps: 4 })])
  assert.deepEqual([s.bodyweight, s.reps, s.best, s.tonnageKg], [true, 9, null, null])
})

test('séance sans série de travail : bilan vide', () => {
  assert.deepEqual(summarizeByExercise([line('a', 'run', 'Course')], [set('a', 1, { isWorking: false })]), [])
})
