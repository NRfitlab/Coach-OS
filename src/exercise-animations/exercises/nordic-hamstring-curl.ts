import { exercise, KNEEL, block, rep } from '../engine/kit'

export default exercise({
  name: 'Nordic hamstring curl',
  label: 'Nordic hamstring curl',
  main: ['ischios'],
  help: ['mollets'],
  start: { ...KNEEL, arms: { up: 26, plane: 12, bend: 105, palm: [0, -0.3, 1], fingers: 'up' } },
  ...rep({ tilt: 66, neck: [-6, 0, 0], legs: { bend: 24 }, arms: { up: 62, bend: 84 } }, { go: 3.2, hold: 0.4 }),
  grip: -1,
  props: [{ shape: 'cylinder', size: [0.5, 5], at: [0, 1.45, -3.9], material: 'pad' }, block(0.4, 1.4, 0.4, 2.3, -3.9, 0, 'steel'), block(0.4, 1.4, 0.4, -2.3, -3.9, 0, 'steel')],
  view: { az: 76 },
})
