import { block, exercise, rep } from '../engine/kit'

export default exercise({
  name: 'Bench dip',
  label: 'Dips sur banc',
  main: ['triceps'],
  help: ['pectoraux', 'deltoides'],
  start: { y: 5.0, z: 0.85, tilt: -4, legs: { foot: [1, 8.4], yaw: 4, heel: -34 }, arms: { hand: [1.9, 4.35, -0.75], elbow: [0.15, 0, -1], palm: [0, -1, -0.5], fingers: [0, -0.5, 1] } },
  ...rep({ y: 2.75, z: 1.15, tilt: 2, legs: { foot: [1, 8.4], yaw: 4, heel: -30 } }, { rest: 0.7, go: 2, hold: 0.4, back: 1.4 }),
  grip: -0.7,
  props: [block(9, 0.8, 2.8, 0, -1.75, 3.5), block(0.5, 3.5, 0.5, 3.4, -1.75, 0, 'steel'), block(0.5, 3.5, 0.5, -3.4, -1.75, 0, 'steel')],
  view: { az: 66 },
})
