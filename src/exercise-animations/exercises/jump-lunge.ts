import { exercise, mirror } from '../engine/kit'
import type { Arm, Pose } from '../engine/types'

const swing = (up: number): Arm => ({ up, plane: 6, bend: 78, turn: -8 })
/** Fente basse, pied gauche devant. */
const low: Pose = { y: 5.75, z: -0.1, tilt: 8, legL: { foot: [0.95, 3.7], yaw: 3, heel: 0 }, legR: { foot: [0.95, -3.9], yaw: 2, heel: 54 }, armR: swing(40), armL: swing(-24) }
const push: Pose = { y: 8.5, z: 0, tilt: 3, legL: { foot: [0.95, 3.7], yaw: 3, heel: 30 }, legR: { foot: [0.95, -3.9], yaw: 2, heel: 62 }, armR: swing(14), armL: swing(4) }
const air = (z: number): Pose => ({ y: 11.6, z: 0, tilt: 2, legL: { foot: [0.95, z], h: 2.5, yaw: 3, heel: 36 }, legR: { foot: [0.95, -z - 0.6], h: 2.6, yaw: 2, heel: 46 }, armR: swing(34), armL: swing(30) })

export default exercise({
  name: 'Jump lunge',
  label: 'Fente sautée',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets', 'ischios'],
  start: low,
  rest: 0.2,
  steps: [
    { to: push, in: 0.26, ease: 'push' }, { to: air(0.3), in: 0.24, ease: 'land', effort: 0.7 }, { to: mirror(push), in: 0.28, ease: 'push', effort: 0.4 }, { to: mirror(low), in: 0.3, hold: 0.2, ease: 'land', effort: 0.9 },
    { to: mirror(push), in: 0.26, ease: 'push' }, { to: mirror(air(0.3)), in: 0.24, ease: 'land', effort: 0.7 }, { to: push, in: 0.28, ease: 'push', effort: 0.4 }, { in: 0.3, ease: 'land', effort: 0.9 },
  ],
  view: { az: 62 },
})
