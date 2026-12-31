import { exercise, STAND, mirror } from '../engine/kit'
import type { Pose } from '../engine/types'

const pull: Pose = { y: 9.2, z: 0, tilt: -2, legR: { foot: [0.7, 0], yaw: 3 }, legL: { hip: -16, bend: 151, abd: 0, point: 58 }, armL: { hand: ['footL', 0, 0.55, 1.3], elbow: [0.6, 0, -1], thumb: 'in' }, armR: { up: 60, plane: 60, bend: 20 } }

export default exercise({
  name: 'Walking quad stretch',
  label: 'Marche avec étirement du quadriceps',
  main: ['quadriceps'],
  help: [],
  start: { ...STAND, y: 9.1, z: 0.4, tilt: 3, legL: { foot: [1, -1.8], yaw: 4, heel: 26 }, legR: { foot: [1, 1.8], yaw: 4 } },
  rest: 0.1,
  steps: [{ to: pull, in: 0.95, hold: 0.8, travel: 1.8 }, { to: { ...STAND, y: 9.1, z: 0.4, tilt: 3, legL: { foot: [1, 1.8], yaw: 4, heel: 0 }, legR: { foot: [1, -1.8], yaw: 4, heel: 26 } }, in: 0.9, hold: 0.1, travel: 1.8, effort: 0.2 }, { to: { ...mirror(pull), legL: { foot: [0.7, 0], yaw: 3, heel: 0 } }, in: 0.95, hold: 0.8, travel: 1.8 }, { in: 0.9, travel: 1.8 }],
  grip: 0.5,
  view: { az: 66 },
})
