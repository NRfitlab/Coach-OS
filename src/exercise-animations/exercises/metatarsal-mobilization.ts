import { exercise, chair, sit, sway } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (a: number, b: number): Pose => ({ armL: { hand: ['footL', 0.45, 0.15, a], elbow: [1, -0.4, 0], palm: [0, -1, 0.1], fingers: [-1, 0, 0.4] }, armR: { hand: ['footL', -0.55, 0.1, b], elbow: [1, -0.4, 0], palm: [0.2, -1, 0], fingers: [1, 0, 0.4] } })

export default exercise({
  name: 'Metatarsal mobilization',
  label: 'Mobilisation des métatarses',
  main: ['mollets'],
  help: [],
  start: { ...sit(), tilt: 14, bend: 16, neck: [20, 0, 0], legR: { foot: [1.3, 4.2], yaw: 4 }, legL: { ankle: ['thighR', -0.1, -3, 1.2], knee: [1, 0.1, 0.5], point: 0 }, ...at(1.1, 0.4) },
  ...sway(at(1.35, 0.2), at(0.85, 0.6), 0.9, 0.2),
  grip: 0.4,
  props: chair(),
  view: { az: 22, el: 14, on: ['shinL', 0, -2.8, 0], half: 4.2 },
})
