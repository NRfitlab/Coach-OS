import assert from 'node:assert/strict'
import { test } from 'node:test'
import { availableMetrics, inPeriod, mixedBasis, niceTicks } from '../progression.ts'

const s = (o = {}) => ({
  assignmentId: 'a', performedAt: '2026-12-01T10:00:00Z', workingSets: 3, totalReps: 15, maxReps: 5, maxLoadKg: 100,
  bodyweight: false, loadBasis: 'total', e1rm: { kg: 116.67, loadKg: 100, reps: 5, lowReliability: false }, tonnageKg: 1500, tonnageSets: 3, ...o,
})
const keys = (x) => availableMetrics(x).map((m) => m.key)

test('mesure par défaut : e1RM en charge, répétitions au poids du corps', () => {
  assert.deepEqual(keys([s()]), ['e1rm', 'load', 'reps', 'tonnage'])
  assert.deepEqual(keys([s({ bodyweight: true, e1rm: null, tonnageKg: null, maxLoadKg: 10 })]), ['reps', 'load'])
  assert.deepEqual(keys([s({ bodyweight: true, e1rm: null, tonnageKg: null, maxLoadKg: null })]), ['reps'])
  assert.deepEqual(keys([]), [])
})

test('bases de saisie différentes signalées, séances sans charge ignorées', () => {
  assert.equal(mixedBasis([s(), s({ loadBasis: 'per_hand' })]), true)
  assert.equal(mixedBasis([s(), s({ loadBasis: 'per_hand', maxLoadKg: null })]), false)
})

test('période : garde les séances récentes, « Tout » garde tout', () => {
  const now = Date.parse('2027-01-01T00:00:00Z')
  const list = ['2026-12-20', '2026-06-01', '2025-01-01'].map((d) => s({ performedAt: `${d}T10:00:00Z` }))
  assert.deepEqual(['3m', '12m', 'all'].map((k) => inPeriod(list, k, now).length), [1, 2, 3])
})

test('graduations : encadrent toujours les valeurs, même identiques', () => {
  for (const [a, b] of [[100, 130], [130.67, 130.67], [0, 0], [5, 6], [1440, 9800], [0.5, 0.7]]) {
    const t = niceTicks(a, b)
    assert.ok(t[0] <= a && t.at(-1) >= b && t.length >= 2 && t.length <= 7, `${a}-${b} : ${t}`)
  }
})
