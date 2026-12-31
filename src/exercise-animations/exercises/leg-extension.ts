import { block, exercise, lift, pad } from '../engine/kit'

export default exercise({
  name: 'Leg extension',
  label: 'Leg extension (extension des genoux à la machine)',
  main: ['quadriceps'],
  help: [],
  start: { y: 6.6, z: 0, tilt: -14, neck: [6, 0, 0], legs: { hip: 78, bend: 96, point: -8, abd: 0 }, arms: { hand: ['pelvis', 2.6, -0.9, 1.1], elbow: [0.7, 0.3, -1], thumb: 'fwd' } },
  ...lift({ legs: { bend: 5, point: 6 } }, { go: 1.3, hold: 0.7, back: 2.4 }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.6, 6.6, 0.6], [0, -1.2, -1.15]), block(3.8, 0.7, 4, 0, 0.8, 4.9), block(0.7, 4.9, 1.6, 0, -0.2, 0, 'dark'), { shape: 'cylinder', size: [0.45, 4.6], at: ['shinL', -1.45, -3.5, 0.92], material: 'pad' }],
  view: { az: 66 },
})
