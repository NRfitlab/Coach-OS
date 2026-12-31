import { exercise, ACROSS } from '../engine/kit'
import type { Arm, Pose } from '../engine/types'

const low: Arm = { hand: [3.7, 0.6, 6], elbow: [0, 0.8, -1], palm: 'up', fingers: 'fwd' }
const sweep = (x: number, y: number, z: number, twist: number, look: number): Pose => ({ twist, side: twist > 60 ? 2 : -9, neck: [0, 0, look], armL: { hand: [x, y, z], elbow: [0, 1, 0], palm: 'down' } })

export default exercise({
  name: 'Side-lying windmill',
  label: 'Moulin à vent en décubitus latéral',
  main: ['obliques', 'hautdos'],
  help: ['pectoraux'],
  start: { ...ACROSS, tilt: 0, side: -9, neck: [0, 0, 0], legs: { hip: 88, bend: 90, abd: 0, point: 10 }, armR: low, armL: { hand: [-3.8, 1.5, 5.9], elbow: [0, 1, 0], palm: 'down' } },
  rest: 0.4,
  steps: [{ to: sweep(-8.4, 3, 4, 14, 10), in: 0.8 }, { to: sweep(-10, 3.4, -0.4, 40, 22), in: 0.8 }, { to: sweep(-8.4, 1.4, -4.8, 66, 30), in: 0.8 }, { to: sweep(-4.6, 0.9, -7, 78, 34), in: 0.8, hold: 0.7 }, { to: sweep(-8.4, 1.4, -4.8, 66, 30), in: 0.8 }, { to: sweep(-10, 3.4, -0.4, 40, 22), in: 0.8 }, { to: sweep(-8.4, 3, 4, 14, 10), in: 0.8 }, { in: 0.8 }],
  view: { az: 10, el: 38 },
})
