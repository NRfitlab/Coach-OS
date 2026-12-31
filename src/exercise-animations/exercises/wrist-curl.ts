import { BOTH, chair, dumbbells, exercise, lift, sit } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (w: number): Pose => ({ arms: { hand: ['thighL', -0.1, -4.55, 1.05], pivot: true, elbow: [0.3, 0.2, -1], palm: 'up', wrist: [w, 0] } })

export default exercise({
  name: 'Wrist curl',
  label: 'Flexion des poignets avec charge',
  main: ['avantbras'],
  help: [],
  start: { ...sit(), tilt: 30, bend: 16, neck: [8, 0, 0], ...at(-42) },
  ...lift(at(44), { go: 1.2, hold: 0.7, back: 1.8 }),
  grip: 1, props: [...dumbbells(BOTH, 0.5), ...chair()],
  view: { az: 58, on: ['thighL', 0, -4.4, 0.4], half: 4.6 },
})
