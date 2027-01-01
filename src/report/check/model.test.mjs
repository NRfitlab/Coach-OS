import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildReport, groupOf, median, reportFileName, toItems, uniqueNames } from '../model.ts'

const flat = (s) => s.replace(/[\u00a0\u202f]/g, ' ')
/** Une séance d'un mouvement. `e` : max estimé d'une série courte ; `low` : d'une série de plus de 10 répétitions. */
const row = (id, day, e, o = {}) => ({
  exerciseId: id, name: id, label: id, movement: null, assignmentId: day, performedAt: `${day}T10:00:00Z`, day, bodyweight: false, loadBasis: 'total',
  maxReps: 8, e1rm: e === null ? null : { kg: e, loadKg: e * 0.8, low: false }, reliable: e === null ? null : { kg: e, loadKg: e * 0.8 },
  volumeSets: 3, primary: [], secondary: [], tonnageKg: 1000, workingSets: 3, tonnageSets: e === null ? 0 : 3, ...o,
})
const session = (day, o = {}) => ({ assignmentId: day, day, quality: 'strength', workingSets: 10, ratedSets: 10, ...o })
const report = (rows, sessions = [], o = {}) => buildReport({ athlete: 'Test', from: '2026-10-07', to: '2026-12-07', rows, sessions, ...o })

// Valeurs lues dans le rapport d'exemple fourni : départ, arrivée, gain affiché.
const EXAMPLE = [[46.7, 77, 65], [36, 56.7, 58], [38, 57, 50], [38, 55, 45], [63.3, 88.7, 40], [70, 98, 40], [33.3, 46.7, 40], [19, 25.3, 33], [26.7, 34.7, 30], [81.7, 105, 29],
  [12, 15.4, 28], [33.6, 42, 25], [63.3, 76, 20], [50.7, 60, 18], [66.7, 76, 14], [33.6, 38.4, 14], [63.3, 68, 7], [30.4, 30.4, 0], [104, 82, -21]]

test('chiffres de l’exemple retrouvés : gains, tri, médiane, durée', () => {
  const m = report(EXAMPLE.flatMap(([a, b], i) => [row(`m${i}`, '2026-10-08', a), row(`m${i}`, '2026-12-01', b)]))
  assert.deepEqual(m.movements.map((x) => Math.round(x.gain)), EXAMPLE.map((x) => x[2]))
  assert.equal(Math.round(m.medianGain), 29)
  assert.equal(m.weeks, 9)
  assert.equal(m.volume.weeks.length, 10)
  assert.deepEqual([m.volume.weeks[0].monday, m.volume.weeks[9].monday], ['2026-10-05', '2026-12-07'])
})
test('mouvement mis en avant : plus haut max estimé, pas le dernier', () => {
  const m = report([row('dc', '2026-10-07', 46.7), row('dc', '2026-11-30', 88), row('dc', '2026-12-07', 77)])
  assert.deepEqual([m.highlight.peakKg, m.highlight.startKg, Math.round(m.movements[0].gain)], [88, 46.7, 65])
})
test('médiane', () => assert.deepEqual([median([]), median([3]), median([1, 9]), median([5, 1, 9])], [null, 3, 5, 5]))

test('hors période, une seule séance et poids du corps : pas de courbe, mais rien ne disparaît', () => {
  const pu = { bodyweight: true, maxReps: 6 }
  const m = report([row('a', '2026-10-06', 50), row('a', '2026-10-20', 60), row('b', '2026-12-08', 60), row('pu', '2026-10-10', null, pu), row('pu', '2026-11-10', null, { ...pu, maxReps: 9 })])
  assert.deepEqual(m.movements, [])
  assert.deepEqual(m.single, ['a'])
  assert.deepEqual(m.bodyweight, [{ label: 'pu', first: 6, last: 9, sessions: 2 }])
  assert.equal(m.medianGain, null)
})
test('séries longues : ignorées si deux séances courtes existent, sinon signalées', () => {
  const low = (id, day, kg) => row(id, day, null, { e1rm: { kg, loadKg: 50, low: true } })
  const both = report([row('a', '2026-10-10', 100), low('a', '2026-10-20', 180), row('a', '2026-11-01', 110)])
  assert.deepEqual(both.movements[0].points.map((p) => p.kg), [100, 110])
  const only = report([low('a', '2026-10-10', 60), low('a', '2026-10-20', 66)])
  assert.equal(only.movements[0].points.every((p) => p.low), true)
  assert.ok(only.footnotes.some((f) => f.includes('Point creux')))
})
test('charge au total puis par haltère : jamais comparées', () => {
  const m = report([row('a', '2026-10-10', 100), row('a', '2026-10-20', 50, { loadBasis: 'per_hand' }), row('a', '2026-11-20', 55, { loadBasis: 'per_hand' })])
  assert.equal(Math.round(m.movements[0].gain), 10)
  assert.ok(m.movements[0].perHand)
  assert.ok(m.footnotes.some((f) => f.includes('de la même façon')))
})
test('volume : tonnes par semaine du lundi, moyenne sur toutes les semaines, semaines vides dites', () => {
  const m = report([row('a', '2026-10-07', 50, { tonnageKg: 2500 }), row('a', '2026-10-11', 50, { tonnageKg: 500 }), row('a', '2026-10-12', 50, { tonnageKg: 2000 }), row('a', '2026-10-13', 50, { tonnageKg: null })],
    ['2026-10-07', '2026-10-12', '2026-10-13'].map((d) => session(d)), { to: '2026-10-25' })
  assert.deepEqual(m.volume.weeks.map((w) => [w.tonnes, w.sessions]), [[3, 1], [2, 2], [0, 0]])
  assert.equal(Math.round(m.volume.meanTonnes * 100), 167)
  assert.deepEqual(m.volume.notes.map(flat), ['1re semaine : une seule séance.', 'Sans séance : 19/10.'])
})
test('zones : une série compte une fois par zone, 1 en principal, 0,5 en secondaire', () => {
  const m = report([row('dl', '2026-10-07', 50, { volumeSets: 4, primary: ['glutes', 'hamstrings'], secondary: ['lats', 'hamstrings', 'forearms'] })], [], { to: '2026-10-11' })
  const z = Object.fromEntries(m.zones.map((x) => [x.label, x.sets]))
  assert.deepEqual([z['Fessiers / ischios'], z.Dos, z['Avant-bras'], z.Mollets, z.Cou], [4, 2, 2, 0, undefined])
})
test('textes propres à chaque athlète', () => {
  const up = { movement: 'horizontal_push' }, lo = { movement: 'squat' }
  const days = ['2026-10-07', '2026-10-14', '2026-10-21', '2026-10-28']
  const a = report([row('dc', days[0], 50, up), row('dc', days[3], 70, up), row('dm', days[0], 30, up), row('dm', days[3], 39, up), row('sq', days[0], 100, lo), row('sq', days[3], 104, lo), row('ht', days[0], 100, lo), row('ht', days[3], 80, lo)],
    days.map((d) => session(d, { ratedSets: 2 })), { to: '2026-10-28' })
  assert.deepEqual(a.strengths.map(flat), ['Haut du corps : +30 à +40 % sur les 2 mouvements suivis.', 'Régularité : 4 séances en 3 semaines, sans semaine vide.'])
  assert.equal(flat(a.toImprove[0]), 'Bas du corps plus lent : ht −20 % et sq +4 %.')
  assert.ok(a.toImprove.some((t) => flat(t).includes('fait sur 20 % des séries')))
  assert.ok(a.footnotes.some((t) => flat(t) === 'ht : charge réduite de 80 à 64 kg sur la période.'))
  const b = report([row('sq', days[0], 100, lo), row('sq', days[3], 112, lo)], [session(days[0]), session(days[3])], { to: '2026-10-28' })
  assert.deepEqual(b.strengths.map(flat), ['sq : +12 % (100 → 112 kg).'])
  assert.ok(b.toImprove.some((t) => flat(t) === 'Régularité : 2 semaines sans séance sur 4.'))
})
test('charges manquantes : comptées seulement pour un exercice déjà chargé', () => {
  const m = report([row('sq', '2026-10-10', null), row('sq', '2026-10-20', 60), row('planche', '2026-10-20', null), row('pu', '2026-10-20', null, { bodyweight: true })], [session('2026-10-10'), session('2026-10-20')])
  assert.ok(m.toImprove.map(flat).includes('Saisir la charge à chaque série : elle manque sur 3 séries.'))
  assert.deepEqual(m.unloaded, ['planche'])
})
test('noms raccourcis, sauf ambiguïté', () => {
  const l = (id, label) => row(id, '2026-10-10', 50, { label })
  assert.deepEqual(report([l('a', 'Leg extension (à la machine)'), l('b', 'Squat (barre)'), l('c', 'Squat (haltère)')]).single, ['Leg extension', 'Squat (barre)', 'Squat (haltère)'])
})
test('athlète sans donnée : rapport vide, sans erreur ni chiffre inventé', () => {
  const m = report([])
  assert.deepEqual([m.sessions.total, m.medianGain, m.highlight, m.volume.meanTonnes, m.strengths, m.toImprove], [0, null, null, null, [], []])
})
test('noms de fichiers : clairs, valides sous Windows, jamais en double', () => {
  const n = reportFileName('Zoé / "Le:Gall"', '2026-10-07', '2026-12-07')
  assert.equal(n, 'Rapport - Zoé Le Gall - 2026-10-07 au 2026-12-07.pdf')
  assert.deepEqual(uniqueNames(['a.pdf', 'A.pdf', 'b.pdf']), ['a.pdf', 'A (2).pdf', 'b.pdf'])
})
test('haut ou bas du corps : famille, sinon muscles principaux', () => {
  assert.deepEqual([
    groupOf('horizontal_push', ['chest']), groupOf('hinge', ['lower_back']), groupOf('core', ['abs', 'obliques']), groupOf('carry', ['forearms', 'traps']),
    groupOf('jump_plyo', ['quadriceps', 'glutes', 'calves']), groupOf('jump_plyo', ['chest', 'triceps']), groupOf('olympic', ['full_body']),
    groupOf(null, ['lats']), groupOf(null, ['glutes']), groupOf(null, []),
  ], ['upper', 'lower', 'upper', 'upper', 'lower', 'upper', 'lower', 'upper', 'lower', null])
})
test('textes corrigés par le coach : une phrase par ligne, lignes vides et puces retirées', () => {
  assert.deepEqual(toItems(' Un point \n\n- Deux\n• Trois\n−21 % au squat\n'), ['Un point', 'Deux', 'Trois', '−21 % au squat'])
})
test('prochain bloc : vide par défaut, sinon repris tel quel', () => {
  assert.deepEqual(report([]).nextBlock, { theme: '', period: '' })
  assert.deepEqual(report([], [], { nextBlock: { theme: 'Force', period: 'Janvier' } }).nextBlock, { theme: 'Force', period: 'Janvier' })
})
test('calendrier : un jour par date, deux séances le même jour réunies, hors période ignoré', () => {
  const m = report([], [session('2026-10-12'), session('2026-10-08'), session('2026-10-12', { assignmentId: 'b', quality: 'hyrox' }), session('2026-10-06')])
  assert.deepEqual(m.calendar, [{ day: '2026-10-08', qualities: ['strength'] }, { day: '2026-10-12', qualities: ['strength', 'hyrox'] }])
  assert.equal(m.sessions.total, 3)
})
