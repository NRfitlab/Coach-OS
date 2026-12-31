import { exercise, chair, sit, sway } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (w: number): Pose => ({ armR: { hand: ['thighR', 0, -4.55, 1.05], pivot: true, elbow: [0.6, 0.2, -1], palm: 'down', wrist: [w, 0] } })

export default exercise({
  name: 'Active wrist flexion and extension',
  label: 'Flexion et extension actives du poignet',
  main: ['avantbras'],
  help: [],
  start: { ...sit(), tilt: 14, bend: 10, neck: [14, 0, 0], ...at(0.01) },
  ...sway(at(-58), at(58), 1.2, 0.4),
  grip: 0.15,
  props: chair(),
  view: { az: -58, on: ['thighR', 0, -4.6, 0.8], half: 3.2 },
})
