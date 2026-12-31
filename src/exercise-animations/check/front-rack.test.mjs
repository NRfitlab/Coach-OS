// Tests du front rack (engine/frontRack.ts) sur les cinq mouvements : node --test src/exercise-animations/check/front-rack.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const vite = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const load = (p) => vite.ssrLoadModule(p)
const { BAR_RACK, HANDS_ABOVE, RACK_CUES, RACK_LIMITS: LIM, inRack, rackAngles, rackGap, readRack } = await load('/engine/frontRack.ts')
const { frameAt, makeSolver, momentAt, timeline } = await load('/engine/pose.ts'), { readBody, fullBody } = await load('/engine/body.ts'), { makeTechniqueCheck } = await load('/check/technique.ts'), { LIMITS } = await load('/check/defects.ts')
const file = readFileSync(root + 'engine/body.bin'), body = fullBody(readBody(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))), technique = makeTechniqueCheck(body)

const SLUGS = ['thruster', 'clean-and-jerk', 'hang-power-clean', 'power-clean', 'squat-clean'], RATE = 240
const film = (ex) => {
  const solve = makeSolver(body.rig, ex.grip ?? 0), tl = timeline(ex, solve), n = Math.ceil(tl.duration * RATE)
  return Array.from({ length: n }, (_, i) => { const t = i / RATE, f = frameAt(tl, solve, momentAt(tl, t), ex.load); return { t, rack: inRack(f), gap: rackGap(f), L: rackAngles(f, 'L'), R: rackAngles(f, 'R'), arms: ['L', 'R'].map((s) => f.bones[`fore${s}`].p.clone().sub(f.bones[`arm${s}`].p).normalize()) } })
}
const good = { flexion: 80, abduction: 3, rotation: 30, handsAbove: 10 }, faults = (a) => readRack(a).faults.map((q) => q.fault)

// Tout est chargé avant le premier test : le serveur se ferme dès que la file est vide.
const EXERCISES = await Promise.all(SLUGS.map(async (slug) => [slug, (await load(`/exercises/${slug}.ts`)).default]))
for (const [slug, ex] of EXERCISES) {
  const shots = film(ex), on = shots.filter((s) => s.rack), arms = on.flatMap((s) => [s.L, s.R].map((a) => ({ ...a, t: s.t })))
  const within = (key, [lo, hi]) => { for (const a of arms) assert.ok(a[key] >= lo && a[key] <= hi, `${key} ${a[key].toFixed(1)}° à ${a.t.toFixed(2)} s, attendu ${lo} à ${hi}°`) }
  describe(slug, () => {
    test('prend sa position dans la source partagée', () => assert.ok([ex.start, ...ex.steps.map((s) => s.to)].some((p) => p?.arms === BAR_RACK)))
    test('la barre reste au moins une seconde sur les épaules', () => assert.ok(on.length >= RATE, `${on.length / RATE} s`))
    test('flexion dans la plage pendant le rack, buste incliné compris', () => within('flexion', LIM.flexion))
    test('abduction dans la plage pendant le rack', () => within('abduction', LIM.abduction))
    test('rotation dans la plage pendant le rack', () => within('rotation', LIM.rotation))
    test('mains au-dessus des coudes pendant le rack', () => { for (const a of arms) assert.ok(a.handsAbove >= HANDS_ABOVE, `${a.handsAbove.toFixed(1)} cm à ${a.t.toFixed(2)} s`) })
    test('gauche et droite identiques à 0,5° près', () => { for (const s of on) for (const k of ['flexion', 'abduction', 'rotation']) assert.ok(Math.abs(s.L[k] - s.R[k]) <= 0.5, `${k} à ${s.t.toFixed(2)} s`) })
    test('entrée et sortie du rack sans saut d’angle', () => {
      for (let i = 1; i < shots.length; i++) if (Math.min(shots[i].gap, shots[i - 1].gap) < 15) for (const k of [0, 1]) { const d = shots[i].arms[k].angleTo(shots[i - 1].arms[k]) * 57.2958; assert.ok(d <= LIMITS['saut du bras'], `${d.toFixed(1)}° en 1/240 s à ${shots[i].t.toFixed(2)} s`) }
    })
    test('aucune contrainte hors du rack', () => {
      const off = shots.filter((s) => !s.rack && readRack(s.L).faults.length)
      assert.ok(off.length > RATE / 4, 'les bras quittent la position de rack hors du rack')
      assert.deepEqual(technique(ex, slug, ['frontRack']).filter((d) => d.cm > LIMITS[d.kind]), [])
    })
    // Une vraie animation faussée exprès : le contrôle doit nommer le bon défaut.
    const bend = (arm) => { const fix = (p) => (p?.arms === BAR_RACK ? { ...p, arms: { ...BAR_RACK, ...arm } } : p); return { ...ex, start: fix(ex.start), steps: ex.steps.map((s) => ({ ...s, to: fix(s.to) })) } }
    for (const [fault, arm] of [['coudes trop bas', { elbow: [0, -1, -0.6] }], ['coudes trop écartés', { elbow: [1, -0.5, 0.2] }], ['coudes ouverts', { elbow: [-1, 0.5, 0.6] }]])
      test(`défaut provoqué : ${fault}`, () => assert.ok(technique(bend(arm), slug, ['frontRack']).some((d) => d.kind === fault && d.cm > LIMITS[d.kind])))
  })
}

describe('lecture des défauts', () => {
  test('position correcte : rien à signaler', () => assert.deepEqual(readRack(good), { faults: [], unknown: [] }))
  test('70° et 90° acceptés, juste à côté refusés', () => {
    assert.deepEqual(LIM.flexion, [70, 90])
    for (const flexion of [70, 90]) assert.deepEqual(faults({ ...good, flexion }), [])
    assert.deepEqual(faults({ ...good, flexion: 69.9 }), ['coudes trop bas']); assert.deepEqual(faults({ ...good, flexion: 90.1 }), ['coudes trop hauts'])
  })
  test('bornes d’abduction, de rotation et de hauteur des mains', () => {
    for (const abduction of LIM.abduction) assert.deepEqual(faults({ ...good, abduction }), [])
    for (const rotation of LIM.rotation) assert.deepEqual(faults({ ...good, rotation }), [])
    assert.deepEqual(faults({ ...good, handsAbove: HANDS_ABOVE }), [])
    assert.deepEqual(faults({ ...good, abduction: LIM.abduction[1] + 0.1 }), ['coudes trop écartés']); assert.deepEqual(faults({ ...good, abduction: LIM.abduction[0] - 0.1 }), ['coudes trop serrés'])
    assert.deepEqual(faults({ ...good, rotation: LIM.rotation[1] + 0.1 }), ['coudes ouverts']); assert.deepEqual(faults({ ...good, handsAbove: HANDS_ABOVE - 0.1 }), ['coudes ouverts'])
  })
  test('chaque défaut porte une consigne courte', () => { for (const q of readRack({ flexion: 40, abduction: 40, rotation: 80, handsAbove: -5 }).faults) { assert.equal(q.cue, RACK_CUES[q.fault]); assert.ok(q.cue.length > 0 && q.cue.length < 70) } })
  test('vue de profil seule : abduction et rotation déclarées inconnues, aucun diagnostic inventé', () => assert.deepEqual(readRack({ flexion: 80 }), { faults: [], unknown: ['abduction', 'rotation'] }))
})
