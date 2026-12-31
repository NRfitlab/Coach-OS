// Consignes de technique mesurables : une fonction par consigne, réutilisable sur toute une famille d'exercices.
// TECHNIQUE dit quelles consignes un exercice doit respecter ; FAMILIES, à quels exercices voisins les comparer.
import { Matrix4, Vector3 as V, type Mesh } from 'three'
import type { FullBody } from '../engine/body'
import { frameAt, makeSolver, momentAt, timeline, type Frame } from '../engine/pose'
import { makeProps } from '../engine/props'
import { inRack, rackAngles, readRack, RACK_BAR } from '../engine/frontRack'
import type { BoneName, Exercise, Shape } from '../engine/types'
import type { Defect, Kind } from './defects'
import { makeSkin } from './skin'

type Side = 'L' | 'R'
type Shot = { t: number; f: Frame; props: Matrix4[]; elbow: Record<Side, number>; knee: number; lean: number; load: V }
type Clip = { at: (t: number) => Frame; ex: Exercise; shots: Shot[]; keys: number[]; duration: number; shapes: readonly Shape[]; skin: ReturnType<typeof makeSkin>; hands: Uint32Array; feet: Record<Side, Uint32Array>; back: Uint32Array; trunk: Uint32Array; pit: Record<Side, Uint32Array>; bones: BoneName[]; fingers: Record<Side, V>; thumbs: Record<Side, V> }
type Found = [kind: Kind, value: number, part: string, at: number]

const deg = 180 / Math.PI, SIDES: Side[] = ['L', 'R'], N = 180
const at = (m: Matrix4) => new V().setFromMatrixPosition(m)
const best = <T>(l: T[], score: (x: T) => number) => l.reduce((a, b) => (score(b) > score(a) ? b : a))
/** Instant où une grandeur a fait la moitié de son trajet entre deux instants. */
const half = (l: Shot[], of: (s: Shot) => number) => { const a = of(l[0]), b = of(l[l.length - 1]); return l.find((s) => Math.abs(of(s) - a) >= Math.abs(b - a) / 2)?.t ?? l[0].t }
const chest = (f: Frame, p: V) => p.clone().sub(f.bones.chest.p).applyQuaternion(f.bones.chest.q.clone().normalize().invert())
/** Écart le plus court entre un ensemble de points de peau et un axe horizontal ou une sphère. */
const gap = (c: Clip, set: Uint32Array, d: (x: number, y: number, z: number) => number) => { let g = Infinity; for (const i of set) g = Math.min(g, d(c.skin.P[i * 3], c.skin.P[i * 3 + 1], c.skin.P[i * 3 + 2])); return g }

/** Bras qui portent une charge. */
const working = (c: Clip): Side[] => { const s = SIDES.filter((k) => c.shapes.some((q) => q.at === `hand${k}`)); return s.length ? s : SIDES }

/** Distance (dm) entre la surface de la barre et la peau du tronc, sur 50 cm de large ; négative si la barre est dans le corps. */
const barGap = (c: Clip, s: Shot) => { c.skin.pose(s.f); let g = Infinity; for (let x = -2.5; x <= 2.5; x += 0.25) g = Math.min(g, c.skin.near(new V(x, s.f.grips.L.y, s.f.grips.L.z), c.trunk).gap - 0.14); return g }
const TESTS = {
  /** La charge monte et descend sur une seule verticale. */
  vertical: (c: Clip): Found[] => { const a = c.shots[0].load, s = best(c.shots, (s) => Math.hypot(s.load.x - a.x, s.load.z - a.z)); return [['trajet non vertical', Math.hypot(s.load.x - a.x, s.load.z - a.z) * 10, 'charge', s.t]] },
  /** Articulation de la hanche sous celle du genou au point le plus bas. */
  deep: (c: Clip): Found[] => { const h = (s: Shot) => s.f.bones.shinL.p.y - s.f.bones.thighL.p.y, s = best(c.shots, h); return [['hanches trop hautes', -h(s) * 10, 'hanches et genoux', s.t]] },
  /** Ballon à 10 cm des mains au moins juste avant qu'il touche le sol. */
  release: (c: Clip): Found[] => {
    const i = c.shapes.findIndex((s) => s.shape === 'sphere'), r = c.shapes[i].size[0], hit = c.shots.findIndex((s) => at(s.props[i]).y - r < 0.1)
    if (hit < 1) return [['lâcher trop tardif', 10, 'le ballon ne tombe jamais', 0]]
    const s = c.shots[hit - 1], b = at(s.props[i]); c.skin.pose(s.f)
    return [['lâcher trop tardif', 10 - (gap(c, c.hands, (x, y, z) => Math.hypot(x - b.x, y - b.y, z - b.z)) - r) * 10, 'ballon encore près des mains', s.t]]
  },
  /** Les deux pieds touchent la barre au même instant, puis les talons repassent derrière elle. */
  feetToBar: (c: Clip): Found[] => {
    const i = c.shapes.findIndex((s) => s.shape === 'cylinder' && s.size[1] > 8), bar = at(c.shots[0].props[i]), r = c.shapes[i].size[0], top = c.shots.filter((s) => s.f.bones.footL.p.y > bar.y - 3)
    if (!top.length) return [['pieds décalés', 100, 'les pieds ne montent pas à la barre', 0]]
    const hit = SIDES.map((s) => top.map((q) => { c.skin.pose(q.f); return { t: q.t, g: gap(c, c.feet[s], (_, y, z) => Math.hypot(y - bar.y, z - bar.z)) - r } }).reduce((a, b) => (b.g < a.g ? b : a)))
    const heel = Math.min(...c.shots.map((s) => s.f.bones.footL.p.z - bar.z))
    return [['contact perdu', Math.max(...hit.map((h) => h.g)) * 10, 'pieds et barre', hit[0].t], ['pieds décalés', Math.abs(hit[0].t - hit[1].t) * 100, 'un pied avant l’autre', hit[0].t], ['pieds décalés', (heel + 1) * 10, 'talons qui ne repassent pas derrière la barre', 0]]
  },
  /** Barre posée sur les épaules : bras parallèles, à la même hauteur, coudes hauts devant. */
  rack: (c: Clip): Found[] => {
    const arm = (f: Frame, s: Side) => chest(f, f.bones[`fore${s}`].p).sub(chest(f, f.bones[`arm${s}`].p)).normalize()
    const on = c.shots.filter((s) => { const g = chest(s.f, s.load); return inRack(s.f) || Math.hypot(g.y - 1.8, g.z - 1.47) < 0.15 })
    if (!on.length) return [['coudes trop bas', 90, 'la barre n’arrive jamais sur les épaules', 0]]
    const wide = best(on, (s) => arm(s.f, 'L').angleTo(arm(s.f, 'R'))), low = best(on, (s) => arm(s.f, 'L').y)
    return [['coudes non parallèles', arm(wide.f, 'L').angleTo(arm(wide.f, 'R')) * deg - 25, 'angle entre les deux bras au-delà de 25°', wide.t], ['coudes trop bas', 55 - Math.acos(-arm(low.f, 'L').y) * deg, 'bras levé à moins de 55°', low.t]]
  },
  /** Front rack des épaulés et du thruster, dans les trois plans (source : engine/frontRack.ts). Jugé seulement quand la barre est posée ; en dehors, coudes jamais plus écartés que les mains pendant la poussée. */
  frontRack: (c: Clip): Found[] => {
    const out: Found[] = [], on = c.shots.filter((s) => inRack(s.f))
    if (!on.length) return [['coudes trop bas', 90, 'la barre n’arrive jamais sur les épaules', 0]]
    for (const s of on) {
      const L = rackAngles(s.f, 'L'), R = rackAngles(s.f, 'R')
      for (const [k, a] of [['gauche', L], ['droit', R]] as const) for (const q of readRack(a).faults) out.push([q.fault, q.by, `bras ${k} : ${q.cue}`, s.t])
      out.push(['bras dissymétriques', Math.max(Math.abs(L.flexion - R.flexion), Math.abs(L.abduction - R.abduction), Math.abs(L.rotation - R.rotation)), 'écart entre les deux bras', s.t])
    }
    for (const s of c.shots) if (chest(s.f, s.load).y > RACK_BAR[0] + 0.6) for (const k of SIDES) { const m = k === 'L' ? 1 : -1; out.push(['coudes écartés', m * (chest(s.f, s.f.bones[`fore${k}`].p).x - chest(s.f, s.f.grips[k]).x) * 10, 'coude plus écarté que la main', s.t]) }
    // entrée et sortie du rack : le bras tourne sans saut (échantillon tous les 1/240 s)
    const n = Math.ceil(c.duration * 240), arm = (i: number) => { const b = c.at((Math.min(i, n - 0.001) / n) * c.duration).bones; return SIDES.map((k) => b[`fore${k}`].p.clone().sub(b[`arm${k}`].p)) }
    for (let i = 1, a = arm(0); i <= n; i++) { const b = arm(i); out.push(['saut du bras', Math.max(a[0].angleTo(b[0]), a[1].angleTo(b[1])) * deg, 'rotation du bras en 1/240 s', (i / n) * c.duration]); a = b }
    return out
  },
  /** Départ d'un développé debout : barre aux épaules, mains juste plus larges qu'elles, coudes un peu en avant ; ensuite, coudes jamais plus écartés que les mains. */
  pressStart: (c: Clip): Found[] => {
    const s = c.shots[0], out: Found[] = [], a = s.f.bones.armL.p, e = s.f.bones.foreL.p, up = Math.acos((a.y - e.y) / a.distanceTo(e)) * deg, wide = (s.f.grips.L.x - a.x) * 10, fwd = (e.z - a.z) * 10
    out.push(['mauvais départ de développé', Math.max(up - 45, 2 - fwd), `coude ${Math.round(fwd)} cm devant l’épaule, bras levé de ${Math.round(up)}°`, s.t], ['mauvais départ de développé', Math.max(1 - wide, wide - 12), `mains ${Math.round(wide)} cm plus larges que les épaules`, s.t])
    for (const q of c.shots) for (const k of SIDES) { const m = k === 'L' ? 1 : -1; out.push(['coudes écartés', m * (q.f.bones[`fore${k}`].p.x - q.f.grips[k].x) * 10, 'coude plus écarté que la main', q.t]) }
    return out
  },
  /** Une seule flexion des genoux avant le verrouillage, courte et sans pencher le buste ; dès que la barre part, les genoux ne replient plus. */
  singleDip: (c: Clip): Found[] => {
    const top = c.shots.findIndex((s) => s.load.y > Math.max(...c.shots.map((q) => q.load.y)) - 0.05), part = c.shots.slice(0, top + 1), low = best(part, (s) => s.knee), i = part.indexOf(low), lean = part.slice(0, i + 1).map((s) => s.lean)
    let least = Infinity, again = 0
    for (const s of part.slice(i)) { least = Math.min(least, s.knee); again = Math.max(again, s.knee - least) }
    return [['double flexion', again - 2, 'les genoux replient avant le verrouillage', low.t], ['double flexion', 15 - (low.knee - part[0].knee), 'pas de flexion au départ', low.t], ['double flexion', Math.max(...lean) - Math.min(...lean) - 5, 'le buste se penche pendant la flexion', low.t], ['double flexion', (low.t - c.shots[0].t - 0.5) * 100, 'flexion trop lente', low.t]]
  },
  /** Le câble et la barre qu'il tire restent hors de la tête (2 mm de marge au moins après l'épaisseur de la barre). */
  clearHead: (c: Clip): Found[] => {
    const i = c.shapes.findIndex((s) => s.shape === 'line'), out: Found[] = []
    if (i < 0) return out
    for (const s of c.shots.filter((_, k) => k % 3 === 0)) {
      c.skin.pose(s.f)
      const m = s.props[i], o = at(m), d = new V().setFromMatrixColumn(m, 0), L = s.f.grips.L, R = s.f.grips.R, held = L.distanceTo(R) < 9 && c.shapes.some((q) => q.at === 'hands' && q.shape === 'cylinder')
      let g = Infinity
      // la peau entière du tronc : celle de la tête seule est ouverte au cou, l'intérieur n'y est pas défini
      const near = (p: V, r: number) => { const q = c.skin.near(p, c.trunk); if (/head|neck/.test(q.bone)) g = Math.min(g, q.gap - r) }
      for (let k = -20; k <= 20; k++) { near(o.clone().addScaledVector(d, k / 40), 0); if (held) near(L.clone().lerp(R, (k + 20) / 40), 0.15) }
      if (g === Infinity) continue
      out.push(['câble dans la tête', (0.02 - g) * 10, 'câble ou barre contre la tête', s.t])
    }
    return out
  },
  /** Barre tenue au-dessus du sommet du crâne, dans l'axe de la tête. */
  aboveHead: (c: Clip): Found[] => c.shots.map((s) => ['barre sous la tête', (2.2 - s.load.clone().sub(s.f.bones.head.p).applyQuaternion(s.f.bones.head.q.clone().normalize().invert()).y) * 10, 'barre plus basse que le sommet du crâne', s.t]),
  /** Tirage vertical : les coudes descendent sous les épaules, jamais derrière elles. */
  elbowsDown: (c: Clip): Found[] => {
    const down = best(c.shots, (s) => s.f.bones.chest.p.y - s.load.y), out: Found[] = []
    for (const k of SIDES) {
      for (const s of c.shots) out.push(['coudes vers l’arrière', (s.f.bones[`arm${k}`].p.z - s.f.bones[`fore${k}`].p.z) * 10 - 1, 'coude derrière l’épaule', s.t])
      const v = down.f.bones[`fore${k}`].p.clone().sub(down.f.bones[`arm${k}`].p); out.push(['coudes trop bas', v.angleTo(new V(0, -1, 0)) * deg - 25, 'bras loin de la verticale en bas', down.t])
    }
    return out
  },
  /** Câble ou chaîne à l'horizontale. */
  level: (c: Clip): Found[] => { if (!c.shapes.some((s) => s.shape === 'line' && (s.at === 'hands' || s.end === 'hands'))) return [];  const i = c.shapes.findIndex((s) => s.shape === 'line' && (s.at === 'hands' || s.end === 'hands')), a = (s: Shot) => { const d = new V().setFromMatrixColumn(s.props[i], 0); return Math.abs(Math.atan2(d.y, Math.hypot(d.x, d.z))) * deg }, s = best(c.shots, a); return [['chaîne inclinée', a(s), 'chaîne', s.t]] },
  /** Jambes, puis buste, puis bras ; retour dans l'ordre inverse, siège immobile tant que les mains n'ont pas passé les genoux. */
  sequence: (c: Clip): Found[] => {
    const e = best(c.shots, (s) => -s.load.z), i = c.shots.indexOf(e), out: Found[] = [], leg = (s: Shot) => s.knee, trunk = (s: Shot) => s.lean, arm = (s: Shot) => s.elbow.L
    for (const [name, part, order] of [['propulsion', c.shots.slice(0, i + 1), [leg, trunk, arm]], ['retour', c.shots.slice(i), [arm, trunk, leg]]] as const) {
      const t = order.map((o) => half(part, o)); out.push(['ordre du mouvement', Math.max(t[0] - t[1], t[1] - t[2]) * 1000 + 40, `${name} : jambes, buste, bras`, t[1]])
    }
    const back = c.shots.slice(i), seat = back.find((s) => s.f.bones.pelvis.p.z - e.f.bones.pelvis.p.z > 0.3)
    // les segments se relaient : le suivant démarre (10 % de son trajet) quand le précédent a presque fini
    const from = c.shots[0], done = (o: (s: Shot) => number, s: Shot) => (o(s) - o(from)) / (o(e) - o(from))
    const start = (o: (s: Shot) => number) => c.shots.slice(0, i + 1).find((s) => done(o, s) > 0.1) ?? e, leave = (o: (s: Shot) => number) => back.find((s) => done(o, s) < 0.9) ?? from
    const relay = (name: string, share: number, least: number, s: Shot) => out.push(['ordre du mouvement', (least - share) * 1000, `${name} (${Math.round(share * 100)} % fait)`, s.t])
    relay('buste parti avant la fin des jambes', done(leg, start(trunk)), 0.6, start(trunk)); relay('bras partis avant la fin du buste', done(trunk, start(arm)), 0.6, start(arm))
    relay('buste parti avant la fin des bras', 1 - done(arm, leave(trunk)), 0.75, leave(trunk)); relay('genoux partis avant la fin du buste', 1 - done(trunk, leave(leg)), 0.85, leave(leg)); relay('genoux partis avant la fin des bras', 1 - done(arm, leave(leg)), 0.95, leave(leg))
    if (seat) out.push(['ordre du mouvement', (seat.f.bones.shinL.p.z - seat.load.z) * 100, 'siège parti avant que les mains passent les genoux', seat.t])
    return out
  },
  /** Rameur : retour environ deux fois plus long que la traction, buste à peine en arrière en fin de traction, genoux tendus sans être verrouillés. */
  strokeRhythm: (c: Clip): Found[] => {
    const e = best(c.shots, (s) => -s.load.z), ratio = (c.duration - e.t) / e.t, back = Math.atan2(new V(0, 1, 0).applyQuaternion(e.f.bones.chest.q).z, 1) * deg
    return [['retour trop rapide', (1.7 - ratio) * 100, `retour ${ratio.toFixed(2)} fois plus long que la traction`, e.t], ['retour trop rapide', (ratio - 2.4) * 100, 'retour trop lent', e.t], ['angle non tenu', Math.abs(-back - 12) - 6, 'buste en fin de traction', e.t], ['angle non tenu', Math.abs(e.knee - 13) - 8, 'genoux en fin de traction', e.t]]
  },
  /** Développé couché ou incliné à la barre : en bas, la barre effleure la poitrine (1 cm au plus) sans y entrer. */
  touchChest: (c: Clip): Found[] => {
    const s = best(c.shots, (q) => -q.load.y), g = barGap(c, s)
    return [['amplitude trop courte', g * 10 - 1, `barre à ${(g * 10).toFixed(1)} cm de la poitrine`, s.t], ['contact perdu', -g * 10, 'barre dans la poitrine', s.t]]
  },
  /** Le retour dure au moins 10 % de plus que la traction. */
  slowReturn: (c: Clip): Found[] => { const e = c.shots.filter((s) => s.load.y < Math.min(...c.shots.map((q) => q.load.y)) + 0.05), a = e[0].t - c.shots[0].t, b = c.duration - e[e.length - 1].t; return [['retour trop rapide', (1.1 - b / a) * 100, `traction ${a.toFixed(2)} s, retour ${b.toFixed(2)} s`, a]] },
  /** Le poignet garde le même angle avec l'avant-bras. */
  wrist: (c: Clip): Found[] => { const s = c.shapes.some((q) => q.at === 'handR') ? 'R' : 'L', a = (q: Shot) => c.fingers[s].clone().applyQuaternion(q.f.bones[`hand${s}`].q).angleTo(q.f.bones[`hand${s}`].p.clone().sub(q.f.bones[`fore${s}`].p)) * deg, l = c.shots.map(a); return [['poignet qui bouge', Math.max(...l) - Math.min(...l), `poignet ${s}`, 0]] },
  /** La main reste au-dessus du coude : seul le coude descend. */
  forearm: (c: Clip): Found[] => { const s = c.shapes.some((q) => q.at === 'handR') ? 'R' : 'L', a = (q: Shot) => q.f.bones[`hand${s}`].p.clone().sub(q.f.bones[`fore${s}`].p).angleTo(new V(0, 1, 0)) * deg, w = best(c.shots, a); return [['avant-bras qui bascule', a(w), `avant-bras ${s} loin de la verticale`, w.t]] },
  /** Bras tendus au point le plus haut. */
  lockout: (c: Clip): Found[] => { const s = best(c.shots, (q) => q.load.y); return [['angle non tenu', Math.max(s.elbow.L, s.elbow.R) - 12, 'coudes fléchis en haut', s.t]] },
  /** Le dos regarde le mur et les talons le touchent. */
  backToWall: (c: Clip): Found[] => {
    const i = c.shapes.findIndex((s) => s.material === 'wall'), m = at(c.shots[0].props[i]).z, face = m - Math.sign(m) * c.shapes[i].size[2] / 2, dir = Math.sign(m), out: Found[] = []
    for (const s of [c.shots[0], c.shots[Math.floor(N * 0.55)]]) { c.skin.pose(s.f); out.push(['dos loin du mur', Math.abs(gap(c, c.back, (_x, _y, z) => (face - z) * dir)) * 10, 'talons et mur', s.t]); if (new V(0, 0, -1).applyQuaternion(s.f.bones.chest.q).z * dir < 0.5) out.push(['dos loin du mur', 100, 'ventre face au mur', s.t]) }
    return out
  },
  /** Le poignet sert de pivot : il reste en place, la charge tourne autour de lui. */
  pivot: (c: Clip): Found[] => SIDES.filter((k) => c.shots.some((s) => s.f.bones[`hand${k}`].q.angleTo(c.shots[0].f.bones[`hand${k}`].q) * deg > 10)).flatMap((k): Found[] => {
    const p = (s: Shot) => s.f.bones[`hand${k}`].p, a = c.shots[0], w = best(c.shots, (s) => p(s).distanceTo(p(a))), g = best(c.shots, (s) => s.f.grips[k].distanceTo(a.f.grips[k]))
    return [['segment qui bouge', p(w).distanceTo(p(a)) * 10, 'poignet', w.t], ['amplitude trop courte', 8 - g.f.grips[k].distanceTo(a.f.grips[k]) * 10, 'charge presque immobile', g.t]]
  }),
  /** Le bras ne bouge pas : seul le coude se plie, et la main ne tourne pas autour de l'avant-bras. */
  elbowOnly: (c: Clip): Found[] => working(c).flatMap((k): Found[] => {
    const e = (s: Shot) => s.f.bones[`fore${k}`].p, a = c.shots[0], w = best(c.shots, (s) => e(s).distanceTo(e(a)))
    const roll = (s: Shot) => { const d = s.f.bones[`hand${k}`].p.clone().sub(e(s)).normalize(), flat = (v: V) => v.addScaledVector(d, -v.dot(d)).normalize(), hinge = flat(new V().crossVectors(e(s).clone().sub(s.f.bones[`arm${k}`].p), d)), t = flat(c.thumbs[k].clone().applyQuaternion(s.f.bones[`hand${k}`].q)); return Math.atan2(new V().crossVectors(hinge, t).dot(d), hinge.dot(t)) * deg }
    const r0 = roll(a), turned = (s: Shot) => Math.abs(((roll(s) - r0 + 540) % 360) - 180), z = best(c.shots, turned)
    return [['segment qui bouge', e(w).distanceTo(e(a)) * 10, 'coude', w.t], ['poignet qui tourne', turned(z), 'main autour de l’avant-bras', z.t]]
  }),
  /** Barres parallèles : la barre passe dans l'axe du poing, du début à la fin. */
  fistOnBar: (c: Clip): Found[] => c.shots.flatMap((s) => SIDES.flatMap((k): Found[] => {
    const i = c.shapes.findIndex((q) => (q.shape === 'cylinder' ? q.size[1] > 4 : q.shape === 'box' && q.size[2] > 4) && Array.isArray(q.at) && Math.sign(q.at[0] as number) === (k === 'L' ? 1 : -1)), m = s.props[i], axis = new V().setFromMatrixColumn(m, c.shapes[i].shape === 'box' ? 2 : 0).normalize(), d = s.f.grips[k].clone().sub(at(m))
    return [['contact perdu', d.addScaledVector(axis, -d.dot(axis)).length() * 10, 'poing et barre', s.t], ['main dans la charge', Math.acos(Math.min(1, Math.abs(axis.dot(c.thumbs[k].clone().applyQuaternion(s.f.bones[`hand${k}`].q))))) * deg - 15, 'barre en travers de la main', s.t]]
  })),
  /** Avant-bras à la verticale pendant toute la marche. */
  upright: (c: Clip): Found[] => { const a = (s: Shot) => s.f.bones.handL.p.clone().sub(s.f.bones.foreL.p).angleTo(new V(0, 1, 0)) * deg, w = best(c.shots, a); return [['angle non tenu', a(w) - 6, 'avant-bras penché', w.t]] },
  /** Rowing en planche : le coude s'arrête à hauteur du dos. */
  elbowToBack: (c: Clip): Found[] => SIDES.map((k): Found => { const h = (s: Shot) => s.f.bones[`fore${k}`].p.y - s.f.bones[`arm${k}`].p.y, w = best(c.shots.filter((q) => q.f.bones.chest.p.y < 8), h); return ['coudes trop hauts', h(w) * 10 - 9, 'coude au-dessus du dos', w.t] }),
  /** Buste incliné sur le côté d'au moins 45°. */
  sideRange: (c: Clip): Found[] => { const a = (s: Shot) => { const v = new V(0, 1, 0).applyQuaternion(s.f.bones.chest.q); return Math.abs(Math.atan2(v.x, v.y)) * deg }, w = best(c.shots, a); return [['amplitude trop courte', 45 - a(w), 'inclinaison du buste', w.t]] },
  /** Dragon flag : corps presque vertical en haut, à l'horizontale en bas. */
  flagRange: (c: Clip): Found[] => { const a = (s: Shot) => { const v = s.f.bones.footL.p.clone().sub(s.f.bones.thighL.p); return Math.atan2(v.y, Math.hypot(v.x, v.z)) * deg }, l = c.shots.map(a); return [['amplitude trop courte', 70 - Math.max(...l), 'jambes en haut', 0], ['amplitude trop courte', Math.min(...l) - 10, 'jambes en bas', 0]] },
  /** Dragon flag : en bas, le dos et les fessiers reposent sur le banc. */
  restOnBench: (c: Clip): Found[] => { const i = c.shapes.findIndex((s) => s.shape === 'box' && s.size[0] >= 2), top = i < 0 ? 4.3 : at(c.shots[0].props[i]).y + c.shapes[i].size[1] / 2, s = best(c.shots, (q) => -q.f.bones.pelvis.p.y); c.skin.pose(s.f); let low = Infinity; for (const k of c.back) low = Math.min(low, c.skin.P[k * 3 + 1]); return [['contact perdu', Math.max(low, s.f.bones.pelvis.p.y - 1.15) * 10 - top * 10, 'dos et banc', s.t]] },
  /** La main qui porte la charge glisse le long de la cuisse : moins de 17 cm entre elle et l'axe de la cuisse. */
  loadClose: (c: Clip): Found[] => { const far = (s: Shot) => Math.max(...working(c).map((k) => { const a = s.f.bones[`thigh${k}`].p, b = s.f.bones[`shin${k}`].p, d = b.clone().sub(a).normalize(), v = s.f.grips[k].clone().sub(a); return v.addScaledVector(d, -v.dot(d)).length() })), w = best(c.shots, far); return [['contact perdu', far(w) * 10 - 17, 'haltère loin de la cuisse', w.t]] },
  /** Développé : la charge reste au-dessus du coude, avant-bras vertical de face comme de profil, et la main ne pivote pas sur la barre. */
  stacked: (c: Clip): Found[] => c.shots.flatMap((s) => working(c).flatMap((k): Found[] => {
    const d = s.f.bones[`hand${k}`].p.clone().sub(s.f.bones[`fore${k}`].p), thumb = c.thumbs[k].clone().applyQuaternion(s.f.bones[`hand${k}`].q), two = c.shapes.some((q) => q.at === 'hands')
    return [['charge hors de l’avant-bras', d.angleTo(new V(0, 1, 0)) * deg, 'avant-bras loin de la verticale', s.t], ['charge hors de l’avant-bras', two ? Math.acos(Math.min(1, Math.abs(thumb.x))) * deg : 0, 'main de travers sur la barre', s.t]]
  })),
  /** Pupitre : son bord haut est dans l'aisselle et l'arrière du bras repose dessus, de l'aisselle au coude, du début à la fin. */
  armsOnPad: (c: Clip): Found[] => {
    const i = c.shapes.reduce((b, s, k) => (s.shape === 'box' && s.rotate && s.material === 'pad' ? k : b), -1), [w, h, l] = c.shapes[i].size, out: Found[] = []
    for (const s of c.shots.filter((_, k) => k % 6 === 0)) {
      c.skin.pose(s.f); const inv = s.props[i].clone().invert(), q = new V()
      for (const k of SIDES) {
        const sh = s.f.bones[`arm${k}`].p, edge = new V(sh.x, h / 2, -l / 2).applyMatrix4(s.props[i]), slices = [-9, -9, -9]
        out.push(['aisselle loin du pupitre', Math.abs(c.skin.near(edge, c.pit[k]).gap) * 10, `aisselle ${k} et bord haut`, s.t])
        for (const n of c.pit[k]) { if (!/^arm/.test(c.bones[c.skin.top[n]])) continue; q.set(c.skin.P[n * 3], c.skin.P[n * 3 + 1], c.skin.P[n * 3 + 2]).applyMatrix4(inv); if (Math.abs(q.x) > w / 2 || Math.abs(q.z) > l / 2) continue; const b = Math.min(2, Math.floor(((q.z + l / 2) / 1.7) * 3)); slices[b] = Math.max(slices[b], h / 2 - q.y) }
        slices.forEach((d, n) => out.push(['contact perdu', Math.abs(d) * 10, `bras ${k} et pupitre, tiers ${n + 1}`, s.t]))
      }
    }
    return out
  },
  /** Muscle-up : appui final bras tendus, bassin au-dessus de la barre et derrière elle. */
  support: (c: Clip): Found[] => {
    const i = c.shapes.findIndex((s) => s.shape === 'cylinder' && s.size[1] > 8), bar = at(c.shots[0].props[i]), s = best(c.shots, (q) => q.f.bones.pelvis.p.y), hip = s.f.bones.pelvis.p
    return [['angle non tenu', Math.max(s.elbow.L, s.elbow.R) - 15, 'coudes fléchis en appui', s.t], ['amplitude trop courte', (bar.y - hip.y) * 10, 'bassin sous la barre', s.t], ['appui interdit', (hip.z - bar.z) * 10, 'bassin devant la barre', s.t]]
  },
  /** Cuisse au moins à 45° derrière la verticale. */
  kickRange: (c: Clip): Found[] => { const a = (s: Shot) => { const v = s.f.bones.shinL.p.clone().sub(s.f.bones.thighL.p); return Math.atan2(-v.z, -v.y) * deg }, w = best(c.shots, a); return [['amplitude trop courte', 45 - a(w), 'cuisse vers l’arrière', w.t]] },
} satisfies Record<string, (c: Clip) => Found[]>
export type Test = keyof typeof TESTS

export const TECHNIQUE: Record<string, Test[]> = {
  'barbell-curl': ['elbowOnly'], 'dumbbell-curl': ['elbowOnly'], 'hammer-curl': ['elbowOnly'], 'cable-curl': ['elbowOnly'], 'preacher-curl': ['elbowOnly', 'armsOnPad'], 'muscle-up': ['support'], 'active-elbow-flexion-and-extension': ['elbowOnly'],
  'banded-wrist-extension': ['pivot'], 'active-wrist-flexion-and-extension': ['pivot'], 'l-sit': ['fistOnBar'], 'overhead-squat': ['deep'], 'dumbbell-squat': ['deep'], 'seated-cable-row': ['level'],
  'bench-press': ['lockout'], 'incline-bench-press': ['lockout', 'stacked', 'touchChest'], 'decline-bench-press': ['lockout'], 'floor-press': ['lockout'], 'dumbbell-bench-press': ['lockout', 'stacked'], 'incline-dumbbell-press': ['lockout'], 'pause-bench-press': ['lockout'],
  'close-grip-bench-press': ['lockout'], 'smith-machine-bench-press': ['lockout'], 'machine-shoulder-press': ['lockout'], 'seated-dumbbell-shoulder-press': ['lockout'], 'arnold-press': ['lockout'],
  'reverse-curl': ['elbowOnly'], 'concentration-curl': ['elbowOnly'], 'incline-dumbbell-curl': ['elbowOnly'], 'wrist-curl': ['pivot'], 'reverse-wrist-curl': ['pivot'],
  'parallel-bar-dip': ['fistOnBar'], 'weighted-dip': ['fistOnBar'], 'assisted-dip': ['fistOnBar'], 'bottoms-up-carry': ['upright'], 'renegade-row': ['elbowToBack'],
  'dumbbell-side-bend': ['sideRange', 'loadClose'], 'dragon-flag': ['flagRange', 'restOnBench'], 'cable-glute-kickback': ['kickRange'], 'cable-woodchop': ['level'],
  'z-press': ['vertical', 'lockout'], 'wall-ball': ['deep', 'lockout'], 'medicine-ball-slam': ['release'], 'toes-to-bar': ['feetToBar'],
  'power-clean': ['rack', 'frontRack'], 'hang-power-clean': ['rack', 'frontRack'], 'squat-clean': ['rack', 'frontRack'], 'clean-and-jerk': ['rack', 'frontRack', 'lockout'], 'front-rack-lunge': ['rack'], 'front-squat': ['rack'], 'thruster': ['rack', 'frontRack', 'lockout'],
  'overhead-press': ['pressStart', 'vertical', 'lockout'], 'push-press': ['pressStart', 'vertical', 'lockout', 'singleDip'], 'cable-crunch': ['clearHead', 'aboveHead'], 'lat-pulldown': ['elbowsDown', 'clearHead', 'forearm'],
  'row-ergometer': ['level', 'sequence', 'strokeRhythm'], 'skierg': ['slowReturn'], 'single-arm-lat-pulldown': ['wrist', 'forearm'], 'handstand-push-up': ['backToWall'],
}
/** Exercices voisins : la même consigne leur est appliquée pour information. */
export const FAMILIES: Partial<Record<Test, { title: string; slugs: string[] }>> = {
  elbowOnly: { title: 'Coude fixe, main qui ne tourne pas (curls, extensions)', slugs: ['barbell-curl', 'dumbbell-curl', 'hammer-curl', 'preacher-curl', 'cable-curl', 'cable-triceps-pushdown', 'skull-crusher', 'overhead-triceps-extension', 'triceps-kickback', 'active-elbow-flexion-and-extension'] },
  stacked: { title: 'Charge au-dessus de l’avant-bras (développés)', slugs: ['bench-press', 'decline-bench-press', 'close-grip-bench-press', 'pause-bench-press', 'floor-press', 'smith-machine-bench-press', 'incline-dumbbell-press', 'seated-dumbbell-shoulder-press', 'arnold-press', 'overhead-press', 'push-press', 'z-press', 'machine-shoulder-press', 'dumbbell-bench-press', 'incline-bench-press'] },
  touchChest: { title: 'Barre qui descend jusqu’à la poitrine (développés à la barre)', slugs: ['bench-press', 'decline-bench-press', 'close-grip-bench-press', 'pause-bench-press', 'smith-machine-bench-press'] },
  pivot: { title: 'Poignet pivot (la charge tourne autour de lui)', slugs: ['banded-wrist-extension', 'active-wrist-flexion-and-extension', 'wrist-circles'] },
  fistOnBar: { title: 'Barre parallèle dans l’axe du poing', slugs: ['l-sit'] },
  elbowToBack: { title: 'Coude à hauteur du dos (rowings au sol)', slugs: ['man-maker'] },
  vertical: { title: 'Poussée verticale (développés)', slugs: ['z-press', 'thruster', 'push-jerk', 'landmine-press', 'seated-dumbbell-shoulder-press', 'arnold-press'] },
  deep: { title: 'Hanches sous les genoux (squats complets)', slugs: ['squat-clean', 'front-squat', 'thruster', 'back-squat', 'low-bar-back-squat', 'pause-back-squat', 'tempo-back-squat', 'safety-bar-squat', 'overhead-squat', 'zercher-squat', 'zombie-squat', 'goblet-squat', 'dumbbell-squat', 'dumbbell-front-squat', 'double-kettlebell-front-squat', 'bodyweight-squat', 'heel-elevated-squat', 'snatch', 'clean-and-jerk'] },
  release: { title: 'Ballon lâché avant l’impact (lancers)', slugs: ['medicine-ball-slam'] },
  rack: { title: 'Coudes hauts et parallèles, barre sur les épaules', slugs: ['power-clean', 'hang-power-clean', 'squat-clean', 'clean-and-jerk', 'front-squat', 'front-rack-lunge', 'thruster'] },
  lockout: { title: 'Bras tendus en haut (développés, arrachés)', slugs: ['push-jerk', 'landmine-press', 'handstand-push-up', 'seated-dumbbell-shoulder-press', 'arnold-press', 'dumbbell-snatch', 'snatch', 'power-snatch', 'overhead-squat', 'devil-press', 'bench-press', 'incline-bench-press', 'decline-bench-press', 'floor-press', 'dumbbell-bench-press', 'incline-dumbbell-press'] },
  pressStart: { title: 'Développés à la barre : départ, puis coudes sous les mains', slugs: ['push-jerk', 'z-press'] },
  clearHead: { title: 'Câble et barre hors de la tête', slugs: ['single-arm-lat-pulldown', 'straight-arm-pulldown', 'cable-triceps-pushdown', 'face-pull', 'cable-curl', 'cable-fly', 'cable-external-rotation', 'cable-pull-through', 'pallof-press', 'seated-cable-row', 'overhead-triceps-extension'] },
  elbowsDown: { title: 'Coudes sous les épaules (tirages verticaux)', slugs: ['single-arm-lat-pulldown', 'pull-up', 'neutral-grip-pull-up', 'weighted-pull-up', 'assisted-pull-up'] },
  slowReturn: { title: 'Retour plus lent que l’effort (tirages vers le bas)', slugs: ['lat-pulldown', 'single-arm-lat-pulldown', 'straight-arm-pulldown', 'cable-triceps-pushdown'] },
  level: { title: 'Câble horizontal (tirages horizontaux)', slugs: ['seated-cable-row', 'face-pull', 'machine-row'] },
  forearm: { title: 'Avant-bras sous la prise (tirages verticaux)', slugs: ['lat-pulldown', 'pull-up', 'neutral-grip-pull-up', 'weighted-pull-up', 'assisted-pull-up'] },
  wrist: { title: 'Poignet fixe (tirages)', slugs: ['lat-pulldown', 'straight-arm-pulldown', 'cable-triceps-pushdown', 'seated-cable-row', 'machine-row', 'face-pull', 'pull-up', 'neutral-grip-pull-up', 'barbell-row', 'dumbbell-row'] },
}

export function makeTechniqueCheck(body: FullBody) {
  const { rig } = body, skin = makeSkin(body), hands = skin.pick('hands', (b) => /^hand/.test(b)), trunk = skin.pick('trunk', (b) => !/arm|fore|hand/.test(b)), back = skin.pick('back', (b) => !/arm|fore|hand|clav|head|neck/.test(b))
  const feet = { L: skin.pick('feetL', (b) => /^(foot|toes)L/.test(b)), R: skin.pick('feetR', (b) => /^(foot|toes)R/.test(b)) }, pit = { L: skin.pick('pitL', (b) => /^(armL|clavL|chest|thorax)$/.test(b)), R: skin.pick('pitR', (b) => /^(armR|clavR|chest|thorax)$/.test(b)) }, fingers = { L: new V(...rig.hands.L.fingers), R: new V(...rig.hands.R.fingers) }, thumbs = { L: new V(...rig.hands.L.thumb), R: new V(...rig.hands.R.thumb) }
  const bend = (f: Frame, a: BoneName, b: BoneName, c: BoneName) => f.bones[b].p.clone().sub(f.bones[a].p).angleTo(f.bones[c].p.clone().sub(f.bones[b].p)) * deg

  return function check(ex: Exercise, slug: string, only?: Test[]): Defect[] {
    const names = only ?? TECHNIQUE[slug]
    if (!names?.length) return []
    const solve = makeSolver(rig, ex.grip ?? 0), tl = timeline(ex, solve), shapes = ex.props ?? [], props = makeProps(shapes, rig), rest = ex.rest ?? 0
    const shots = Array.from({ length: N + 1 }, (_, i): Shot => {
      const t = rest + ((tl.duration - rest) * i) / N, m = momentAt(tl, Math.min(t, tl.duration - 1e-6)), f = Object.assign(frameAt(tl, solve, m, ex.load), { key: m.i, u: m.u, loop: t / tl.duration }), trunk = f.bones.chest.p.clone().sub(f.bones.pelvis.p)
      props.update(f)
      return { t, f, props: props.group.children.map((c) => (c as Mesh).matrix.clone()), elbow: { L: bend(f, 'armL', 'foreL', 'handL'), R: bend(f, 'armR', 'foreR', 'handR') }, knee: bend(f, 'thighL', 'shinL', 'footL'), lean: Math.atan2(trunk.z, trunk.y) * deg, load: f.grips.L.clone().lerp(f.grips.R, 0.5) }
    })
    const clip: Clip = { at: (t) => frameAt(tl, solve, momentAt(tl, t), ex.load), ex, shots, keys: tl.keys.map((k) => k.at), duration: tl.duration, shapes, skin, hands, feet, back, trunk, pit, bones: rig.bones, fingers, thumbs }, worst = new Map<Kind, Defect>()
    for (const n of names) for (const [kind, v, part, t] of TESTS[n](clip)) { const cm = Math.round(v * 10) / 10; if (cm > (worst.get(kind)?.cm ?? 0)) worst.set(kind, { kind, cm, part, at: Math.round(t * 100) / 100 }) }
    props.dispose()
    return [...worst.values()]
  }
}
