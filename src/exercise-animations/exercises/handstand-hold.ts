import { exercise, wall } from '../engine/kit'
import type { Arm, Pose } from '../engine/types'

const arms: Arm = { hand: [2.4, 0.02, -1.2], elbow: [0.6, 0, -1], palm: 'down', fingers: 'fwd' }
/** Une jambe déjà haute, l'autre encore en appui sur la pointe. */
const lunge: Pose = { y: 8.9, z: -4.3, tilt: 154, neck: [-12, 0, 0], legL: { hip: 52, bend: 14, abd: 1, point: 35 }, legR: { foot: [0.8, -9.6], yaw: 0, heel: 58 } }
const kick: Pose = { y: 9.9, z: -2.7, tilt: 166, neck: [-16, 0, 0], legL: { hip: 16, bend: 6, abd: 1, point: 40 }, legR: { hip: 78, bend: 26, abd: 0, point: 45 } }

export default exercise({
  name: 'Handstand hold',
  label: 'Équilibre sur les mains au mur',
  main: ['deltoides'],
  help: ['triceps', 'abdominaux', 'hautdos'],
  start: { y: 8.7, z: -5.7, tilt: 143, neck: [-10, 0, 0], legL: { foot: [0.8, -10.6], yaw: 0, heel: 50 }, legR: { foot: [0.8, -9.6], yaw: 0, heel: 50 }, arms },
  rest: 0.6,
  steps: [
    // une jambe monte, l'autre pousse, puis les deux talons trouvent le mur
    { to: lunge, in: 0.55, effort: 0.6 }, { to: kick, in: 0.45, via: true, ease: 'push', effort: 0.7 },
    { to: { y: 10.62, z: -0.3, tilt: 184, shrug: 10, neck: [-22, 0, 0], legs: { hip: 0, bend: 2, abd: 1, point: 40 } }, in: 0.6, hold: 3, ease: 'land' },
    { to: kick, in: 0.8, via: true, ease: 'push', effort: 0.7 }, { to: lunge, in: 0.55, ease: 'land', effort: 0.6 },
    { in: 0.6, effort: 0.4 },
  ],
  grip: -1,
  props: wall(1.15),
  view: { az: 100 },
})
