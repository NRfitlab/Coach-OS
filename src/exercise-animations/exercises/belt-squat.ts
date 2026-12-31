import { exercise, SQUAT, block, handle, link, rep } from '../engine/kit'

export default exercise({
  name: 'Belt squat',
  label: 'Belt squat (squat à la ceinture)',
  main: ['quadriceps', 'fessiers'],
  help: [],
  start: { ...SQUAT, legs: { foot: [2.1, 0], h: 1.6, yaw: 18 }, arms: { hand: [1.8, 10.6, 4.2], elbow: [1, -0.6, -0.2], thumb: 'in' } },
  ...rep({ depth: 0.95, tilt: 24 }),
  grip: 1,
  props: [block(2.4, 1.6, 5, 2.4, 0.6, 0, 'dark'), block(2.4, 1.6, 5, -2.4, 0.6, 0, 'dark'), handle(6, [0, 10.6, 4.2]), block(0.4, 10.6, 0.4, 3, 4.2, 0, 'dark'), block(0.4, 10.6, 0.4, -3, 4.2, 0, 'dark'), link(['pelvis', 0, -0.6, 1.1], [0, 0.6, 0.6], 'steel'), { shape: 'cylinder', size: [1.45, 0.3], at: ['pelvis', 0, 0.2, 0.05], rotate: [0, 0, 90], material: 'pad' }],
  view: { az: 48 },
})
