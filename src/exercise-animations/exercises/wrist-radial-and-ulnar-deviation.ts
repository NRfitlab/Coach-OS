import { exercise, chair, sit, sway } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (w: number): Pose => ({ armR: { hand: ['thighR', 0, -4.55, 1.05], pivot: true, elbow: [0.6, 0.2, -1], palm: 'down', wrist: [0, w] } })

export default exercise({
  name: 'Wrist radial and ulnar deviation',
  label: 'Inclinaisons radiale et ulnaire du poignet',
  main: ['avantbras'],
  help: [],
  start: { ...sit(), tilt: 14, bend: 10, neck: [14, 0, 0], ...at(0.01) },
  ...sway(at(20), at(-30), 1.1, 0.4),
  grip: 0.15,
  props: chair(),
  view: { az: -8, el: 46, on: ['thighR', 0, -4.8, 0.8], half: 2.8 },
})
