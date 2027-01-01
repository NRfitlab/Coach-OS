import assert from 'node:assert/strict'
import { test } from 'node:test'
import { outdatedRefs } from '../outdatedRefs.ts'

const ref = (id, kind, exercise_id, value) => ({ id, kind, exercise_id, value })
const refs = [ref('new', 'one_rm', 'sq', 145), ref('mas2', 'mas', null, 17), ref('old', 'one_rm', 'sq', 140), ref('mas1', 'mas', null, 16)]
const pct = (referenceId) => ({ mode: 'force', sets: 3, reps: 5, rpe: 8, load: { type: 'percent_reference', value: 80, referenceId } })
const run = (...lines) => outdatedRefs({ workout_blocks: [{ workout_exercises: lines.map(([exercise_id, prescription], i) => ({ id: `l${i}`, exercise_id, prescription })) }] }, refs)

test('ancienne référence : seule la référence change, le reste de la prescription est conservé', () => {
  const [o, ...rest] = run(['sq', pct('old')], ['sq', pct('new')], ['sq', { mode: 'force', sets: 3, reps: 5, load: { type: 'kg', value: 100 } }])
  assert.equal(rest.length, 0)
  assert.deepEqual([o.lineId, o.from.value, o.to.value], ['l0', 140, 145])
  assert.deepEqual(o.prescription, pct('new'))
})
test('% de VMA', () => {
  const c = (referenceId) => ({ mode: 'course', repeats: 6, intensity: { unit: 'percent_mas', value: 100, referenceId } })
  assert.deepEqual(run(['run', c('mas1')])[0].prescription, c('mas2'))
})
test('référence d’un autre athlète : remplacée si possible, signalée sinon', () => {
  const [a, b] = run(['sq', pct('inconnue')], ['bench', pct('inconnue')])
  assert.deepEqual([a.from, a.to.id, b.from, b.to], [null, 'new', null, null])
  assert.deepEqual(b.prescription, pct('inconnue'))
})
