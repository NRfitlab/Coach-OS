import { exercise, mirror } from '../engine/kit'
import type { Pose } from '../engine/types'

const side: Pose = { x: 3, y: 7.4, z: -0.6, tilt: 36, legL: { foot: [3.5, 0], yaw: 6, heel: 0 }, legR: { ankle: [-1.6, 2.4, -3.4], point: 30, knee: [0, -0.4, 1] }, armR: { up: 52, plane: 14, bend: 34 }, armL: { up: -44, plane: -14, bend: 24 } }
const air: Pose = { x: 0, y: 9.6, z: -0.4, tilt: 22, legL: { ankle: [2.6, 2.2, -1.2], point: 34, knee: [0, 0, 1] }, legR: { ankle: [2.4, 2.4, -0.6], point: 20, knee: [0, 0, 1] }, arms: { up: 16, plane: 40, bend: 40 } }

export default exercise({
  name: 'Skater bound',
  label: 'Saut du patineur',
  main: ['fessiers'],
  help: ['quadriceps', 'mollets'],
  start: side,
  rest: 0.35,
  steps: [{ to: air, in: 0.36, ease: 'land', effort: 1 }, { to: mirror(side), in: 0.36, hold: 0.35, ease: 'push', effort: 0.8 }, { to: mirror(air), in: 0.36, ease: 'land', effort: 1 }, { in: 0.36, ease: 'push', effort: 0.8 }],
  view: { az: 14 },
})
