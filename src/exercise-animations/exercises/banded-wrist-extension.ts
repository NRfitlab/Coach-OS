import { exercise, chair, lift, link, sit } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (w: number): Pose => ({ armR: { hand: ['thighR', 0, -4.55, 1.05], pivot: true, elbow: [0.6, 0.2, -1], palm: 'down', wrist: [w, 0] } })

export default exercise({
  name: 'Banded wrist extension',
  label: 'Extension du poignet à la bande',
  main: ['avantbras'],
  help: [],
  start: { ...sit(), tilt: 14, bend: 10, neck: [14, 0, 0], ...at(28) },
  ...lift(at(-46), { hold: 0.7 }),
  grip: 1,
  props: [...chair(), link('handR', [-1.3, 0.35, 5.6])],
  view: { az: -52, on: ['thighR', 0, -4.2, 0], half: 4.4 },
})
