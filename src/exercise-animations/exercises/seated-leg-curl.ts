import { exercise, block, lift, pad } from '../engine/kit'

export default exercise({
  name: 'Seated leg curl',
  label: 'Leg curl assis',
  main: ['ischios'],
  help: [],
  start: { y: 6.6, z: 0, tilt: -14, neck: [6, 0, 0], legs: { hip: 78, bend: 6, point: -5, abd: 0 }, arms: { hand: ['thighL', 0.2, -2.2, 1.45], elbow: [1, 0, -0.6], thumb: 'in' } },
  ...lift({ legs: { bend: 104 } }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.6, 6.6, 0.6], [0, -1.2, -1.15]), block(3.8, 0.7, 4, 0, 0.8, 4.9), block(0.7, 4.9, 1.6, 0, -0.2, 0, 'dark'), { shape: 'cylinder', size: [0.42, 4.6], at: ['shinL', -1.45, -3.7, -0.95], material: 'pad' }, { shape: 'cylinder', size: [0.5, 5], at: ['thighL', -1.3, -3.2, 1.35], material: 'pad' }],
  view: { az: 66 },
})
