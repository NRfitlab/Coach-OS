import { exercise, RELAX, mirror } from '../engine/kit'
import type { Pose } from '../engine/types'

const low: Pose = { y: 8.85, z: -1.4, tilt: 86, bend: 16, neck: [-6, 0, 0], legL: { foot: [1, 1.6], yaw: 0, heel: -24 }, legR: { foot: [1, -1.5], yaw: 4 }, arms: { hand: [1.5, 2.2, 2.8], elbow: [0.4, 0.4, 0], palm: 'in', fingers: 'fwd' } }
const next: Pose = { y: 9.1, z: 0.3, tilt: 4, legL: { foot: [1, -1.6], yaw: 4, heel: 22 }, legR: { foot: [1, 1.5], yaw: 0, heel: -4 }, arms: RELAX }

export default exercise({
  name: 'Walking hamstring sweep',
  label: 'Balayage des ischio-jambiers en marchant',
  main: ['ischios'],
  help: ['mollets'],
  start: { y: 9.1, z: 0.3, tilt: 4, legR: { foot: [1, -1.6], yaw: 4, heel: 22 }, legL: { foot: [1, 1.5], yaw: 0, heel: -4 }, arms: RELAX },
  rest: 0.05,
  steps: [{ to: low, in: 1.3, hold: 0.5 }, { to: next, in: 1.2, travel: 3.1, effort: 0.2 }, { to: mirror(low), in: 1.3, hold: 0.5 }, { in: 1.2, travel: 3.1 }],
  view: { az: 64 },
})
