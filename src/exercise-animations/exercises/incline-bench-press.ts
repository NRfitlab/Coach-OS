import { exercise, barbell, block, pad, track } from '../engine/kit'

/** Réglages du geste. Longueurs en dm, angles en degrés, durées en secondes. */
const SETUP = {
  /** Écart de chaque main au milieu de la barre : prise de 66 cm. */
  grip: 3.3,
  /** Trajet de la barre, de haut en bas : [hauteur, profondeur, direction du coude, recul des omoplates]. Le coude reste sous la main, donc l'avant-bras reste sous la barre. */
  top: [14.35, -2.95, [0.75, -0.3, 0.55], -10],
  path: [
    [13.9, -2.55, [0.72, -0.32, 0.61], -10],
    [13, -2.25, [0.59, -0.42, 0.69], -10],
    [12, -2.15, [0.56, -0.51, 0.65], -13],
    [11, -2.15, [0.51, -0.63, 0.58], -16],
    [10.2, -2.2, [0.45, -0.74, 0.5], -18.5],
    [9.6, -2.3, [0.38, -0.83, 0.42], -20.5],
    /** Position basse : la barre effleure le haut de la poitrine. */
    [9.12, -2.35, [0.34, -0.89, 0.3], -22],
  ],
  /** Pause en haut, descente, pause en bas, montée. */
  tempo: { rest: 1.3, go: 2, hold: 0.4, back: 1.4 },
} as const
type Point = readonly [y: number, z: number, elbow: readonly [number, number, number], blades: number]
const at = ([y, z, elbow]: Point) => ({ hand: [SETUP.grip, y, z], elbow, thumb: 'in' }) as const
const lift = track(SETUP.top[0], SETUP.path.map(at), SETUP.tempo)
/** Les omoplates se serrent à la descente et reviennent à la montée, au même rythme que la barre. */
const down = SETUP.path.map((p) => p[3]), blades = [...down, ...down.slice(0, -1).reverse()]
const steps = lift.steps.map((s, i) => (s.to ? { ...s, to: { ...s.to, protract: blades[i] } } : s))

export default exercise({
  name: 'Incline bench press',
  label: 'Développé incliné',
  main: ['pectoraux', 'deltoides'],
  help: ['triceps'],
  start: { y: 5.3, z: 0, tilt: -52, protract: SETUP.top[3], neck: [8, 0, 0], legs: { foot: [2.2, 3.8], yaw: 14 }, arms: at(SETUP.top) },
  rest: lift.rest,
  steps,
  grip: 1,
  props: [...barbell(), pad(['chest', 0, 0, 0], [2.9, 7.4, 0.7], [0, -0.6, -1.15]), block(2.9, 0.7, 3.4, 0, 0.7, 3.55, 'pad', [-10, 0, 0]), block(0.5, 3.6, 0.5, 0, 0.6, 0, 'steel'), block(0.5, 5.4, 0.5, 0, -4.6, 0, 'steel'), block(0.5, 0.4, 6, 0, -2, 0, 'steel')],
  view: { az: 46, el: 8 },
})
