import { barbell, chair, exercise, lift, sit } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (w: number): Pose => ({ arms: { hand: ['thighL', 0.2, -4.55, 1.05], pivot: true, elbow: [0.2, 0.2, -1], palm: 'down', wrist: [w, 0] } })

export default exercise({
  name: 'Reverse wrist curl',
  label: 'Extension des poignets avec charge',
  main: ['avantbras'],
  help: [],
  start: { ...sit(), tilt: 30, bend: 16, neck: [8, 0, 0], ...at(38) },
  ...lift(at(-44), { go: 1.2, hold: 0.7, back: 1.8 }),
  grip: 1, props: [...barbell('hands', { plate: 0.9, length: 9 }), ...chair()],
  view: { az: 40, on: ['thighL', -0.6, -4.4, 0.4], half: 4.6 },
})
