import { exercise, barbell, block, link, pad, rep } from '../engine/kit'

export default exercise({
  name: 'Decline bench press',
  label: 'Développé décliné',
  main: ['pectoraux'],
  help: ['triceps'],
  start: { y: 6.6, z: 0, tilt: -108, neck: [6, 0, 0], legs: { ankle: [1.2, 4.2, 4.6], knee: [0, 1, 0.8], point: 10 }, arms: { hand: [3.1, 11.5, -4], elbow: [1, -0.8, 0.6], thumb: 'in' } },
  ...rep({ arms: { hand: [3.1, 7.2, -2.8] } }, { go: 2, hold: 0.5, back: 1.4 }),
  grip: 1,
  props: [...barbell(), pad(['chest', 0, 0, 0], [2.9, 9.6, 0.7], [0, -0.4, -0.95]), { shape: 'cylinder', size: [0.42, 4], at: [0, 5.1, 4.9], material: 'pad' }, { ...block(0.5, 4, 0.5, 0, 3.6, 0, 'steel') }, block(0.5, 2, 0.5, 0, -5, 0, 'steel'), { ...link([0, 1, 4], [0, 1, -5.4], 'steel', 0.2) }],
  view: { az: 42, el: 12 },
})
