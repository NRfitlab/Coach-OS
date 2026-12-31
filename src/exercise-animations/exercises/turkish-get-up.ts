import { exercise, KB_SWING, kettlebells } from '../engine/kit'
import type { Arm, Leg, Pose } from '../engine/types'

/** Le bras chargé (droit) reste vertical du sol au sommet ; la main gauche sert d'appui. */
const up = (x: number, z: number): Arm => ({ reach: [x, z], elbow: [1, 0, 0], thumb: 'back' })
const palm: Arm = { hand: [3.6, 0.02, -4], elbow: [0.4, 0, -1], palm: [-0.24, -1, 0], fingers: [1, -0.24, 0] }
const foot: Leg = { foot: [1.6, 3.9], yaw: 8, heel: 0 }
const elbow: Pose = { y: 1.15, z: 0, tilt: -62, turn: 12, roll: -10, twist: 18, bend: 18, neck: [10, 0, -24], legR: foot, legL: { ankle: [2.6, 0.75, 7.9], point: 14, knee: [0.2, 1, 0] }, armR: up(1.6, -2.8), armL: { hand: [4.6, 0.35, -1.7], elbow: [-0.1, -1, -0.8], palm: 'down', fingers: [0.4, 0, 1] } }
const hand: Pose = { ...elbow, y: 1.2, tilt: -30, turn: 12, roll: -12, twist: 14, bend: 8, armR: up(1.5, -2), armL: palm }
const bridge: Pose = { y: 3, z: -0.4, tilt: -52, turn: 14, roll: -14, twist: 14, bend: 0, neck: [6, 0, -26], legR: foot, legL: { ankle: [2.4, 0.75, 6.6], point: 10, knee: [0.2, 1, 0.2] }, armR: up(1.2, -2.8), armL: palm }
const knee: Pose = { y: 5, x: 0, z: -0.3, tilt: -8, turn: 40, roll: -44, side: -26, twist: 6, bend: 0, neck: [0, 0, -30], legR: foot, legL: { ankle: [0.4, 0.75, -3.9], point: 60, knee: [0.5, -1, 0.6] }, armR: up(0, -1.4), armL: palm }
/** La jambe gauche passe sous le bassin. */
const sweep: Pose = { ...bridge, y: 4.1, z: -0.4, tilt: -44, turn: 24, roll: -34, side: -12, legL: { ankle: [1, 1.7, 1.2], point: 20, knee: [0.6, 0.6, 1] } }
/** La main quitte le sol, le buste commence à se redresser. */
const leave: Pose = { ...knee, roll: -38, side: -20, armL: { up: 50, plane: 70, bend: 14 }, armR: up(0.3, -1.2) }
const half: Pose = { y: 4.85, x: 0, z: -0.1, tilt: 0, neck: [-8, 0, 0], legR: foot, legL: { ankle: [1.1, 1.5, -3.95], point: 4, knee: [0, -1, 0.3] }, armR: up(2.1, 0), armL: { up: 34, plane: 80, bend: 10 } }
const tall: Pose = { y: 9.25, x: 0, z: 3.8, tilt: 0, neck: [0, 0, 0], legR: foot, legL: { foot: [1.3, 3.9], yaw: 8, heel: 0 }, armR: up(2.1, 3.9), armL: { up: 26, plane: 80, bend: 10 } }
const rise: Pose = { y: 6.9, x: 0, z: 1.6, tilt: 12, neck: [-6, 0, 0], legR: foot, legL: { foot: [1.1, -2.9], yaw: 0, heel: 56 }, armR: up(2.1, 2), armL: { up: 34, plane: 80, bend: 10 } }

export default exercise({
  name: 'Turkish get-up',
  label: 'Relevé turc',
  main: ['deltoides', 'abdominaux', 'fessiers'],
  help: ['obliques', 'quadriceps'],
  start: { y: 1.05, z: 0, tilt: -90, neck: [6, 0, -14], legR: foot, legL: { ankle: [2.6, 0.6, 7.9], point: 14, knee: [0.2, 1, 0] }, armR: up(1.95, -4.7), armL: { hand: [6.3, 0.08, -2.2], elbow: [0, 1, 0], palm: 'down', fingers: [0.8, 0, 0.6] } },
  rest: 0.6,
  steps: [
    { to: elbow, in: 1, hold: 0.2 }, { to: hand, in: 0.7, hold: 0.2, effort: 0.8 }, { to: bridge, in: 0.7, hold: 0.15 }, { to: sweep, in: 0.6 }, { to: knee, in: 0.6, hold: 0.2 }, { to: leave, in: 0.35, ease: 'push' }, { to: half, in: 0.8, hold: 0.25, ease: 'land', effort: 0.8 }, { to: rise, in: 0.7 }, { to: tall, in: 0.7, hold: 0.7, effort: 0.7 },
    { to: rise, in: 0.7, effort: 0.7 }, { to: half, in: 0.8, hold: 0.2, effort: 0.7 }, { to: leave, in: 0.8, ease: 'push', effort: 0.7 }, { to: knee, in: 0.35, hold: 0.15, ease: 'land', effort: 0.8 }, { to: sweep, in: 0.6, effort: 0.8 }, { to: bridge, in: 0.6, effort: 0.8 }, { to: hand, in: 0.7, hold: 0.1, effort: 0.6 }, { to: elbow, in: 0.7, effort: 0.6 }, { in: 1, effort: 0.4 },
  ],
  grip: 0.9,
  props: kettlebells(['handR'], 0.85, { swing: [KB_SWING] }),
  view: { az: 60, el: 10 },
})
