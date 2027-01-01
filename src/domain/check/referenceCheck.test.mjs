import assert from 'node:assert/strict'
import { test } from 'node:test'
import { oneRmHistory, proposeReference } from '../referenceCheck.ts'

const s = (day, kg, o = {}) => ({
  assignmentId: day, performedAt: `${day}T12:00:00Z`, loadBasis: 'total', exerciseBasis: 'total',
  refE1rm: kg === null ? null : { kg, loadKg: 100, reps: 5 }, ...o,
})
const ref = (value, measured_on, o = {}) => ({ id: measured_on, kind: 'one_rm', exercise_id: 'sq', value, measured_on, created_at: `${measured_on}T00:00:00Z`, ...o })

test('propose le meilleur e1RM qui dépasse la référence', () => {
  const p = proposeReference([s('2026-12-20', 118), s('2026-12-10', 121.04)], ref(115, '2026-12-01'))
  assert.deepEqual([p.kg, p.day], [121, '2026-12-10'])
})
test('égal ou inférieur : rien', () => {
  assert.equal(proposeReference([s('2026-12-20', 115.04), s('2026-12-21', 110)], ref(115, '2026-12-01')), null)
})
test('une fois acceptée, la même séance ne propose plus rien', () => {
  const list = [s('2026-12-20', 116.67)]
  const p = proposeReference(list, ref(110, '2026-12-01'))
  assert.equal(proposeReference(list, ref(p.kg, p.day)), null)
})
test('séance antérieure à la référence : ignorée', () => {
  assert.equal(proposeReference([s('2026-06-01', 150)], ref(120, '2026-12-01')), null)
})
test('plus de 10 répétitions seulement : rien', () => {
  assert.equal(proposeReference([s('2026-12-20', null)], ref(100, '2026-12-01')), null)
})
test('autre base de saisie que celle de l’exercice : ignorée', () => {
  assert.equal(proposeReference([s('2026-12-20', 150, { loadBasis: 'per_hand' }), s('2026-12-21', 150, { loadBasis: null })], undefined), null)
})
test('sans référence : propose le meilleur', () => {
  assert.equal(proposeReference([s('2026-12-20', 118), s('2026-12-10', 121)], undefined).kg, 121)
})
test('historique : 1RM de cet exercice seulement, la plus récente d’abord', () => {
  const h = oneRmHistory([ref(1, '2026-01-01'), ref(2, '2026-03-01'), ref(3, '2026-03-01', { created_at: '2026-03-02' }), ref(4, '2026-05-01', { exercise_id: 'x' }), ref(5, '2026-05-01', { kind: 'mas' })], 'sq')
  assert.deepEqual(h.map((r) => r.value), [3, 2, 1])
})
