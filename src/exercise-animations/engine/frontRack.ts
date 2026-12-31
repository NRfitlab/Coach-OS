// Front rack à la barre : source unique de la position des bras (épaulés, épaulé-jeté, thruster), des angles visés et de leur mesure.
// Repère du thorax : x vers la gauche du personnage, y vers la tête, z vers l'avant. Les angles sont mesurés par rapport au BUSTE :
// la barre repose sur lui, ils ne changent donc pas quand il s'incline pendant le squat.
import { Vector3 as V } from 'three'
import type { Frame } from './pose'
import type { Arm, Pose } from './types'

/** Place de la barre sur l'avant des deltoïdes, collée au thorax : [hauteur, avancée]. */
export const RACK_BAR = [2.15, 1.65] as const
/** Demi-écart des mains sur la barre, du sol au jeté : la main ne glisse pas. Prise juste plus large que les épaules, pour limiter la rotation externe. */
export const CLEAN_GRIP = 2.87
/** Même écartement que le tirage (la main ne glisse pas), paume sous la barre, poignet en extension, coude sous l'épaule et loin devant. */
export const BAR_RACK: Arm = { hand: ['chest', CLEAN_GRIP, ...RACK_BAR], elbow: [-0.47, -0.88, 0.59], fingers: [0.14, -0.83, -0.53], palm: [0.08, 0.54, -0.83], local: true }
/** Ce qui change dans le corps pendant le front rack : omoplates en avant pour former l'étagère, prise desserrée. `RACK_OFF` l'annule. */
export const FRONT_RACK = { arms: BAR_RACK, protract: 26, shape: { fist: 0.6 } } satisfies Pose
export const RACK_OFF = { protract: 0 } satisfies Pose

/** Plages en degrés. La flexion vient de la spécification ; abduction et rotation sont des HYPOTHÈSES à faire valider par un coach. */
export const RACK_LIMITS = {
  /** Flexion d'épaule, plan sagittal : 0 bras le long du buste, 90 bras à l'horizontale devant lui. */
  flexion: [70, 90],
  /** Abduction, plan frontal : 0 coude à l'aplomb de l'épaule, positif vers l'extérieur. */
  abduction: [-3, 12],
  /** Rotation de l'épaule : 0 avant-bras dans le plan du bras (neutre), positif quand la main part vers l'extérieur (externe). */
  rotation: [-5, 40],
} as const
/** Les mains restent au moins à cette hauteur au-dessus des coudes, en cm (hypothèse). */
export const HANDS_ABOVE = 3

export type RackAngles = { flexion: number; abduction: number; rotation: number; handsAbove: number }
type Side = 'L' | 'R'
const deg = 180 / Math.PI
/** Angles de l'épaule d'un côté ; gauche et droite se lisent avec les mêmes signes. */
export function rackAngles(f: Frame, s: Side): RackAngles {
  const { chest } = f.bones, back = chest.q.clone().normalize().invert(), m = s === 'L' ? 1 : -1
  const local = (p: V) => { const v = p.clone().sub(chest.p).applyQuaternion(back); return v.setX(v.x * m) }
  const elbow = local(f.bones[`fore${s}`].p), upper = elbow.clone().sub(local(f.bones[`arm${s}`].p)).normalize(), fore = local(f.bones[`hand${s}`].p).sub(elbow)
  // axes perpendiculaires au bras : vers le haut dans le plan sagittal, vers l'extérieur
  const out = new V(1, 0, 0).addScaledVector(upper, -upper.x).normalize(), up = new V().crossVectors(upper, out)
  if (up.y < 0) up.negate()
  return { flexion: Math.atan2(upper.z, -upper.y) * deg, abduction: Math.asin(upper.x) * deg, rotation: Math.atan2(fore.dot(out), fore.dot(up)) * deg, handsAbove: (f.grips[s].y - f.bones[`fore${s}`].p.y) * 10 }
}
/** Écart de la barre à sa place sur les deltoïdes, en cm. */
export function rackGap(f: Frame): number {
  const { chest } = f.bones, g = f.grips.L.clone().lerp(f.grips.R, 0.5).sub(chest.p).applyQuaternion(chest.q.clone().normalize().invert())
  return Math.hypot(g.y - RACK_BAR[0], g.z - RACK_BAR[1]) * 10
}
/** La barre est posée : en deçà de 5 mm. Au-delà, c'est une transition, sans contrainte d'angle. */
export const inRack = (f: Frame): boolean => rackGap(f) < 0.5

export type RackFault = 'coudes trop bas' | 'coudes trop hauts' | 'coudes trop écartés' | 'coudes trop serrés' | 'coudes ouverts'
export const RACK_CUES: Record<RackFault, string> = {
  'coudes trop bas': 'Monter les coudes loin devant, bras presque à l’horizontale.',
  'coudes trop hauts': 'Baisser légèrement les coudes, barre posée sur les épaules.',
  'coudes trop écartés': 'Ramener les coudes sous les épaules, haut du dos serré.',
  'coudes trop serrés': 'Écarter légèrement les coudes, à l’aplomb des épaules.',
  'coudes ouverts': 'Tourner les coudes vers l’intérieur, mains au-dessus des coudes.',
}
export type RackReading = { faults: { fault: RackFault; by: number; cue: string }[]; unknown: ('flexion' | 'abduction' | 'rotation')[] }
/**
 * Lit les défauts d'un front rack. Un angle absent (une vue de profil seule ne donne ni abduction ni rotation) est rendu dans `unknown`,
 * jamais deviné.
 */
export function readRack(a: Partial<RackAngles>): RackReading {
  const out: RackReading = { faults: [], unknown: [] }, ok = (v?: number): v is number => v !== undefined && Number.isFinite(v)
  const add = (fault: RackFault, by: number) => { if (by > 1e-6) out.faults.push({ fault, by, cue: RACK_CUES[fault] }) }
  const { flexion, abduction, rotation } = RACK_LIMITS
  if (ok(a.flexion)) { add('coudes trop bas', flexion[0] - a.flexion); add('coudes trop hauts', a.flexion - flexion[1]) } else out.unknown.push('flexion')
  if (ok(a.abduction)) { add('coudes trop écartés', a.abduction - abduction[1]); add('coudes trop serrés', abduction[0] - a.abduction) } else out.unknown.push('abduction')
  if (ok(a.rotation)) add('coudes ouverts', Math.max(a.rotation - rotation[1], rotation[0] - a.rotation, ok(a.handsAbove) ? HANDS_ABOVE - a.handsAbove : 0))
  else if (ok(a.handsAbove) && a.handsAbove < HANDS_ABOVE) add('coudes ouverts', HANDS_ABOVE - a.handsAbove)
  if (!ok(a.rotation)) out.unknown.push('rotation')
  return out
}
