import { exercise, STAND, mirror } from '../engine/kit'
import type { Pose } from '../engine/types'

const hug = { hand: ['shinL', 0.25, -0.5, 0.95], elbow: [1, -0.4, -0.2], palm: 'back', fingers: [-1, 0.2, 0] } as const
const up: Pose = { y: 9.2, z: 0, tilt: 0, legR: { foot: [0.7, 0], yaw: 3 }, legL: { hip: 125, bend: 130, abd: 0, point: 0 }, armL: hug, armR: { ...hug, hand: ['shinL', 0.25, -0.2, 0.95] } }

export default exercise({
  name: 'Walking knee hug',
  label: 'Marche avec genou à la poitrine',
  main: ['fessiers'],
  help: ['ischios'],
  start: { ...STAND, y: 9.1, z: 0.4, tilt: 3, legL: { foot: [1, -1.8], yaw: 4, heel: 26 }, legR: { foot: [1, 1.8], yaw: 4 } },
  rest: 0.1,
  steps: [{ to: up, in: 0.9, hold: 0.7, travel: 1.8 }, { to: { ...STAND, y: 9.1, z: 0.4, tilt: 3, legL: { foot: [1, 1.8], yaw: 4, heel: 0 }, legR: { foot: [1, -1.8], yaw: 4, heel: 26 } }, in: 0.9, hold: 0.1, travel: 1.8, effort: 0.2 }, { to: { ...mirror(up), legL: { foot: [0.7, 0], yaw: 3, heel: 0 }, arms: undefined }, in: 0.9, hold: 0.7, travel: 1.8 }, { in: 0.9, travel: 1.8 }],
  view: { az: 52 },
})
