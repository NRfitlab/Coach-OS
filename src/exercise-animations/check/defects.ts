// Contrôle des exercices : cherche les défauts de placement, sans affichage 3D.
// Le corps est réduit à un échantillon de sa peau et, pour chaque os, à son contour tranche par tranche.
import { Matrix4, Vector3 as V, type Mesh } from 'three'
import type { FullBody } from '../engine/body'
import { frameAt, makeSolver, timeline, momentAt, type Frame } from '../engine/pose'
import { makeProps } from '../engine/props'
import type { BoneName, Exercise } from '../engine/types'

export type Kind = 'à-coup' | 'segment qui bouge' | 'poignet qui tourne' | 'bras dans le corps' | 'jambes croisées' | 'sous le sol' | 'dans un accessoire' | 'pied sans appui' | 'cible hors de portée' | 'charge dans le corps' | 'charge dans la tête' | 'contact perdu' | 'plateforme de travers' | 'membre qui s’allonge' | 'saut brusque'
  | 'angle non tenu' | 'coude mal placé' | 'amplitude trop courte' | 'prise qui glisse' | 'barre qui s’allonge' | 'pieds en l’air' | 'trajet courbé' | 'mauvais départ' | 'appui interdit' | 'main dans la charge'
  | 'trajet non vertical' | 'lâcher trop tardif' | 'pieds décalés' | 'coudes non parallèles' | 'coudes trop bas' | 'chaîne inclinée' | 'ordre du mouvement' | 'retour trop rapide' | 'poignet qui bouge' | 'dos loin du mur' | 'hanches trop hautes' | 'avant-bras qui bascule' | 'coudes écartés' | 'coudes trop hauts' | 'coudes trop écartés' | 'coudes trop serrés' | 'coudes ouverts' | 'bras dissymétriques' | 'saut du bras' | 'câble dans la tête' | 'coudes vers l’arrière' | 'double flexion' | 'barre sous la tête' | 'mauvais départ de développé'
  | 'poignet plié' | 'matériel dans le corps' | 'main qui quitte la barre' | 'appui décollé' | 'boucle qui saute' | 'à-coup au raccord' | 'charge hors de l’avant-bras' | 'aisselle loin du pupitre'
/** Pire écart de chaque type, en centimètres (en degrés pour les angles). */
export type Defect = { kind: Kind; cm: number; part: string; at: number }

/** Écart toléré, en centimètres : la peau se tasse au contact et le contour est approché. */
export const LIMITS: Record<Kind, number> = { 'à-coup': 60, 'segment qui bouge': 1.5, 'poignet qui tourne': 6, 'bras dans le corps': 4, 'jambes croisées': 5, 'sous le sol': 5, 'dans un accessoire': 5, 'pied sans appui': 4, 'cible hors de portée': 4, 'charge dans le corps': 2.5, 'charge dans la tête': 1, 'contact perdu': 1.5, 'plateforme de travers': 10, 'membre qui s’allonge': 0.1, 'saut brusque': 9,
  'angle non tenu': 0, 'coude mal placé': 1, 'amplitude trop courte': 0, 'prise qui glisse': 2.5, 'barre qui s’allonge': 3, 'pieds en l’air': 1.5, 'trajet courbé': 1, 'mauvais départ': 1, 'appui interdit': 0, 'main dans la charge': 2,
  'trajet non vertical': 1, 'lâcher trop tardif': 0, 'pieds décalés': 1.5, 'coudes non parallèles': 0, 'coudes trop bas': 0, 'chaîne inclinée': 2, 'ordre du mouvement': 0, 'retour trop rapide': 0, 'poignet qui bouge': 12, 'dos loin du mur': 2, 'hanches trop hautes': 0, 'avant-bras qui bascule': 45,
  'coudes écartés': 3, 'coudes trop hauts': 0, 'coudes trop écartés': 0, 'coudes trop serrés': 0, 'coudes ouverts': 0, 'bras dissymétriques': 0.5, 'saut du bras': 5, 'câble dans la tête': 0, 'coudes vers l’arrière': 0, 'double flexion': 0, 'barre sous la tête': 0, 'mauvais départ de développé': 0,
  'poignet plié': 15, 'matériel dans le corps': 2.5, 'main qui quitte la barre': 1.5, 'appui décollé': 1.5, 'boucle qui saute': 0.5, 'à-coup au raccord': 60, 'charge hors de l’avant-bras': 15, 'aisselle loin du pupitre': 1 }

const SLICE = 0.5, TURN = 24
type Shell = Map<number, { x: number; z: number; r: Float32Array }>

export function makeChecker(body: FullBody) {
  const { rig, pos, n } = body, si = body.read('si'), sw = body.read('sw')
  const own = Object.fromEntries(rig.bones.map((b) => [b, [] as V[]])) as Record<BoneName, V[]>
  for (let i = 0; i < n; i++) {
    let top = 0
    for (let k = 1; k < 4; k++) if (sw[i * 4 + k] > sw[i * 4 + top]) top = k
    const b = rig.bones[si[i * 4 + top]]
    own[b].push(new V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).sub(new V(...rig.joints[b])))
  }
  const few = (b: BoneName, max = 140) => { const s = Math.max(1, Math.floor(own[b].length / max)); return own[b].filter((_, i) => i % s === 0) }
  const skin = Object.fromEntries(rig.bones.map((b) => [b, few(b)])) as Record<BoneName, V[]>
  const turnOf = (x: number, z: number) => Math.floor(((Math.atan2(z, x) / Math.PI + 1) / 2) * TURN) % TURN
  const shell = (b: BoneName): Shell => {
    const rows = new Map<number, V[]>(), out: Shell = new Map()
    for (const v of own[b]) { const k = Math.round(v.y / SLICE); rows.set(k, [...(rows.get(k) ?? []), v]) }
    for (const [k, vs] of rows) {
      if (vs.length < 12) continue
      const xs = vs.map((v) => v.x), zs = vs.map((v) => v.z), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2
      // une tranche ouverte (peau partagée avec l'os voisin) n'est pas un contour fiable
      const r = new Float32Array(TURN)
      for (const v of vs) { const t = turnOf(v.x - x, v.z - z); r[t] = Math.max(r[t], Math.hypot(v.x - x, v.z - z)) }
      out.set(k, { x, z, r })
    }
    return out
  }
  const shells = new Map(rig.bones.map((b) => [b, shell(b)]))
  /** Profondeur d'un point sous la peau de l'os `b` (0 : dehors). */
  const depth = (p: V, b: BoneName, f: Frame): number => {
    const o = f.bones[b], v = p.clone().sub(o.p).applyQuaternion(o.q.clone().normalize().invert()), row = shells.get(b)!.get(Math.round(v.y / SLICE))
    if (!row) return 0
    const x = v.x - row.x, z = v.z - row.z
    const t = turnOf(x, z)
    // le plus petit des secteurs voisins : une bosse isolée ne compte pas
    return Math.max(0, Math.min(row.r[t], row.r[(t + 1) % TURN], row.r[(t + TURN - 1) % TURN]) - Math.hypot(x, z))
  }
  const PARTS = (['L', 'R'] as const).flatMap((s): [string, BoneName[]][] => [[`foot${s}`, [`foot${s}`, `toes${s}`]], [`hand${s}`, [`hand${s}`]], [`shin${s}`, [`shin${s}`]], [`fore${s}`, [`fore${s}`]]])
  /** Dessous du talon et de l'avant du pied. */
  const floor = rig.ground - rig.joints.footL[1], sole = [new V(0, floor, -0.35), new V(0, floor, rig.joints.toesL[2] - rig.joints.footL[2])]
  const TRUNK: BoneName[] = ['pelvis', 'lumbar', 'waist', 'thorax', 'chest', 'head']

  return function check(ex: Exercise): Defect[] {
    const solve = makeSolver(rig, ex.grip ?? 0), tl = timeline(ex, solve), props = makeProps(ex.props ?? [], rig), worst = new Map<Kind, Defect>()
    const note = (kind: Kind, d: number, part: string, at: number) => { const cm = Math.round(d * 100) / 10; if (cm > (worst.get(kind)?.cm ?? 0)) worst.set(kind, { kind, cm, part, at: Math.round(at * 100) / 100 }) }
    const times = tl.keys.flatMap((k, i) => { const e = tl.keys[i + 1], a = k.at + k.hold; return e ? [k.at + k.hold / 2, ...(tl.flow ? [0.5] : [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88]).map((u) => a + (e.at - a) * u)] : [Math.min(k.at, tl.duration - 1e-4)] })
    for (const t of times) {
      const f = frameAt(tl, solve, momentAt(tl, t), ex.load)
      const world = (b: BoneName, v: V) => v.clone().applyQuaternion(f.bones[b].q.clone().normalize()).add(f.bones[b].p)
      const points = Object.fromEntries(rig.bones.map((b) => [b, skin[b].map((v) => world(b, v))])) as Record<BoneName, V[]>
      note('cible hors de portée', f.reach, 'main ou pied', t)
      for (const s of ['L', 'R'] as const) {
        const o = s === 'L' ? 'R' : 'L', side = s === 'L' ? 'gauche' : 'droit'
        const legs: BoneName[] = ['thighL', 'thighR', 'shinL', 'shinR']
        for (const b of [`fore${s}`, `hand${s}`] as BoneName[]) for (const p of points[b]) for (const c of [...TRUNK, ...legs]) note('bras dans le corps', depth(p, c, f) - (b === `hand${s}` ? 3 : 0), `${b} dans ${c}`, t) // une main posée s'enfonce un peu dans l'enveloppe
        // le bras : seulement sa moitié basse, le haut touche toujours le tronc
        const half = f.bones[`fore${s}`].p.clone().sub(f.bones[`arm${s}`].p)
        for (const p of points[`arm${s}`]) if (p.clone().sub(f.bones[`arm${s}`].p).dot(half) > 0.55 * half.lengthSq()) for (const c of [...TRUNK, ...legs]) note('bras dans le corps', depth(p, c, f), `arm${s} dans ${c}`, t)
        if (s === 'L') for (const b of ['shinL', 'footL', 'toesL'] as BoneName[]) for (const p of points[b]) for (const c of [`thigh${o}`, `shin${o}`, `foot${o}`] as BoneName[]) note('jambes croisées', depth(p, c, f), `${b} dans ${c}`, t)
        else if (side) for (const p of points[`foot${s}`]) for (const c of [`thigh${o}`, `shin${o}`] as BoneName[]) note('jambes croisées', depth(p, c, f), `foot${s} dans ${c}`, t)
      }
      for (const b of rig.bones) if (!/^hand/.test(b)) for (const p of points[b]) note('sous le sol', -p.y, b, t)
      // --- accessoires pleins
      props.update(Object.assign(f, { key: momentAt(tl, t).i, u: momentAt(tl, t).u, loop: t / tl.duration }))
      const boxes = (ex.props ?? []).flatMap((s, i) => (s.shape === 'box' ? [{ s, inv: new Matrix4().copy((props.group.children[i] as Mesh).matrix).invert() }] : []))
      const q = new V()
      for (const { s, inv } of boxes) for (const b of rig.bones) for (const p of points[b]) {
        q.copy(p).applyMatrix4(inv)
        note('dans un accessoire', Math.min(s.size[0] / 2 - Math.abs(q.x), s.size[1] / 2 - Math.abs(q.y), s.size[2] / 2 - Math.abs(q.z)), b, t)
      }
      // une plaque mince traversée : de la peau des deux côtés, à l'intérieur de sa surface
      for (const { s, inv } of boxes) {
        const d = s.size.indexOf(Math.min(...s.size)), face = [0, 1, 2].filter((i) => i !== d)
        if (s.size[d] > 0.8 || face.some((i) => s.size[i] < 1.5)) continue
        for (const [name, bones] of PARTS) {
          let over = 0, under = 0
          for (const b of bones) for (const p of points[b]) {
            const c = q.copy(p).applyMatrix4(inv).toArray()
            if (face.some((i) => Math.abs(c[i]) > s.size[i] / 2)) continue
            over = Math.max(over, c[d] - s.size[d] / 2); under = Math.max(under, -c[d] - s.size[d] / 2)
          }
          if (over > 0 && under > 0) note('dans un accessoire', Math.min(over, under) + s.size[d], name, t)
        }
      }
      // --- pied posé en hauteur : il faut un appui juste dessous
      const m = momentAt(tl, t), flat = tl.keys[m.i].flat
      if (m.u === 0) for (const s of ['L', 'R'] as const) {
        const g = flat.leg[s]
        if (g.tag !== 'foot' || g.n[1] < 0.3 || tl.flow) continue
        // une barre tenue dans les mains n'est pas un appui
        const under = boxes.filter(({ s: box }) => !String(box.at).startsWith('hand'))
        if (!under.length) continue
        // le talon et l'avant du pied, ou l'avant seul si le talon est levé ou dans le vide
        for (const v of g.n[7] > 0 || g.n[10] ? sole.slice(1) : sole) {
          let gap = Infinity
          const p = world(`foot${s}`, v)
          for (const { s: box, inv } of under) { q.copy(p).applyMatrix4(inv); gap = Math.min(gap, Math.hypot(...q.toArray().map((x, i) => Math.max(0, Math.abs(x) - box.size[i] / 2)))) }
          note('pied sans appui', gap, `foot${s}`, t)
        }
      }
    }
    props.dispose()
    return [...worst.values()]
  }
}
