// Contrôles valables pour tous les exercices, sans liste à tenir : poignet dans l'axe, matériel fixe hors du corps, mains qui restent sur une barre fixe, appuis qui tiennent, boucle qui se referme.
// motion.ts regarde la charge portée ; ici, c'est le matériel qui ne bouge pas avec les mains (barre fixe, banc, pupitre, câble).
import { Matrix4, Vector3 as V, type Mesh } from 'three'
import type { FullBody } from '../engine/body'
import { frameAt, makeSolver, momentAt, timeline, type Frame } from '../engine/pose'
import { makeProps } from '../engine/props'
import type { BoneName, Exercise } from '../engine/types'
import type { Defect } from './defects'
import { makeSkin } from './skin'

const deg = 180 / Math.PI, SIDES = ['L', 'R'] as const, N = 24
const REGIONS: [string, RegExp][] = [['dos et buste', /^(chest|thorax|waist|lumbar)$/], ['bassin', /^pelvis$/], ['bras gauche', /^armL$/], ['bras droit', /^armR$/]]

export function makeEquipmentCheck(body: FullBody) {
  const { rig } = body, skin = makeSkin(body), half = (_: number, i: number) => i % 2 === 0
  const all = skin.pick('all', () => true).filter(half), solid = skin.pick('solid', (b) => !/hand|foot|toes/.test(b)).filter(half), regions = REGIONS.map(([name, re]) => ({ name, set: skin.pick(name, (b) => re.test(b)) }))
  const fingers = { L: new V(...rig.hands.L.fingers), R: new V(...rig.hands.R.fingers) }

  return function check(ex: Exercise): Defect[] {
    const solve = makeSolver(rig, ex.grip ?? 0), tl = timeline(ex, solve), shapes = ex.props ?? [], props = makeProps(shapes, rig), worst = new Map<string, Defect>()
    const note = (kind: Defect['kind'], v: number, part: string, at: number) => { const cm = Math.round(v * 10) / 10; if (cm > (worst.get(kind)?.cm ?? 0)) worst.set(kind, { kind, cm, part, at: Math.round(at * 100) / 100 }) }
    const frame = (t: number): Frame => { const m = momentAt(tl, Math.min(t, tl.duration - 1e-6)); return Object.assign(frameAt(tl, solve, m, ex.load), { key: m.i, u: m.u, loop: t / tl.duration }) }
    const matrix = (i: number) => (props.group.children[i] as Mesh).matrix
    const still = shapes.map((s, i) => ({ s, i })).filter(({ s }) => !s.background && !s.path && !s.turns && s.material !== 'band' && s.material !== 'strap' && s.material !== 'wall')
    const rods = still.filter(({ s }) => (s.shape === 'cylinder' && typeof s.at !== 'string' && typeof s.at[0] === 'number' && s.size[1] > 3) || s.shape === 'line')
    const boxes = still.filter(({ s }) => s.shape === 'box' && !(typeof s.at === 'string'))
    const bars = rods.filter(({ s }) => s.shape === 'cylinder' && s.size[0] < 0.3)
    const holds = (ex.grip ?? 0) > 0 && shapes.some((s) => String(s.at).startsWith('hand') || String(s.end).startsWith('hand')) || bars.length > 0 && (ex.grip ?? 0) > 0
    // une main libre, posée sur le banc ou le genou, n'est pas jugée ; ni un exercice dont le poignet est l'articulation qui travaille
    const one = SIDES.filter((h) => shapes.some((q) => q.at === `hand${h}` || q.end === `hand${h}`)), bends = [ex.start, ...ex.steps.map((x) => x.to)].some((x) => x?.arms?.pivot || x?.armL?.pivot || x?.armR?.pivot)
    const gripping = bends ? [] : one.length && !shapes.some((q) => q.at === 'hands' || q.end === 'hands') ? one : SIDES
    const p = new V(), q = new V(), inv = new Matrix4()
    const grabbed = new Map<string, number>(), touching = new Map<string, boolean>()

    // instants réguliers sur la boucle, plus chaque pose clé ; la pose de départ d'abord
    const times = [...new Set([...Array.from({ length: N }, (_, i) => (tl.duration * i) / N), ...tl.keys.map((k) => Math.min(k.at, tl.duration - 1e-4))])].sort((a, b) => a - b)
    for (const t of times) {
      const f = frame(t); props.update(f)
      if (holds) for (const s of gripping) {
        const fore = f.bones[`hand${s}`].p.clone().sub(f.bones[`fore${s}`].p)
        note('poignet plié', p.copy(fingers[s]).applyQuaternion(f.bones[`hand${s}`].q).angleTo(fore) * deg, `poignet ${s === 'L' ? 'gauche' : 'droit'}`, t)
      }
      if (rods.length || boxes.length) skin.pose(f)
      // --- barre fixe ou câble : distance signée de son axe à la peau, hors mains (et pieds, qui peuvent s'y poser)
      for (const { s, i } of rods) {
        const m = matrix(i), long = s.shape === 'line' ? new V().setFromMatrixColumn(m, 0).length() : s.size[1], r = s.size[0], n = Math.ceil(long / 0.3), o = new V().setFromMatrixPosition(m), d = new V().setFromMatrixColumn(m, 0).normalize()
        for (let k = 0; k <= n; k++) {
          p.copy(o).addScaledVector(d, (k / n - 0.5) * long)
          if (p.distanceTo(f.bones.thorax.p) > 11) continue
          const near = skin.near(p, all)
          if (!/^(hand|foot|toes)/.test(near.bone)) note('matériel dans le corps', (Math.min(r, 0.3) - near.gap) * 10, `${s.shape === 'line' ? 'câble' : 'barre fixe'} dans ${near.bone}`, t)
        }
      }
      // --- banc, pupitre, dossier : profondeur de la peau dans le volume
      for (const { s, i } of boxes) {
        inv.copy(matrix(i)).invert()
        for (const k of solid) {
          q.set(skin.P[k * 3], skin.P[k * 3 + 1], skin.P[k * 3 + 2]).applyMatrix4(inv)
          const in_ = Math.min(s.size[0] / 2 - Math.abs(q.x), s.size[1] / 2 - Math.abs(q.y), s.size[2] / 2 - Math.abs(q.z))
          if (in_ > 0) note('matériel dans le corps', in_ * 10, `${s.material === 'pad' ? 'coussin' : 'support'} dans ${rig.bones[skin.top[k]]}`, t)
        }
        // appui présent au départ : il doit tenir toute la boucle
        if (s.material === 'pad' && typeof s.at[0] === 'number') for (const { name, set } of regions) {
          let gap = Infinity
          for (const k of set) { q.set(skin.P[k * 3], skin.P[k * 3 + 1], skin.P[k * 3 + 2]).applyMatrix4(inv); gap = Math.min(gap, Math.hypot(Math.max(0, Math.abs(q.x) - s.size[0] / 2), Math.max(0, Math.abs(q.y) - s.size[1] / 2), Math.max(0, Math.abs(q.z) - s.size[2] / 2))) }
          const key = `${i}${name}`
          if (t === 0) touching.set(key, gap < 0.1)
          else if (touching.get(key)) note('appui décollé', gap * 10, `${name} et coussin`, t)
        }
      }
      // --- mains sur une barre fixe
      if ((ex.grip ?? 0) > 0) for (const { i } of bars) for (const h of SIDES) {
        inv.copy(matrix(i)).invert(); q.copy(f.grips[h]).applyMatrix4(inv)
        const key = `${i}${h}`, d = Math.hypot(q.y, q.z)
        if (t === 0 && d < 0.35) grabbed.set(key, q.x)
        const x = grabbed.get(key)
        if (x !== undefined) note('main qui quitte la barre', Math.hypot(d, q.x - x) * 10, `main ${h === 'L' ? 'gauche' : 'droite'}`, t)
      }
    }
    // --- raccord : la dernière image rejoint la première, et à la même vitesse
    const e = 1 / 240, spots = (t: number) => { const b = frame(t).bones; return rig.bones.map((k: BoneName) => b[k].p.clone()) }
    const [a0, a1, z0, z1] = [spots(0), spots(e), spots(tl.duration - 1e-5 - e), spots(tl.duration - 1e-5)]
    if (!ex.travel) rig.bones.forEach((name, i) => { note('boucle qui saute', z1[i].distanceTo(a0[i]) * 10, name, tl.duration); note('à-coup au raccord', (a1[i].clone().sub(a0[i]).sub(z1[i].clone().sub(z0[i])).length() / e) * 10, name, tl.duration) })
    props.dispose()
    return [...worst.values()]
  }
}
