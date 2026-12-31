import { block, exercise, lift, link } from '../engine/kit'

export default exercise({
  name: 'Banded row',
  label: 'Rowing à la bande',
  main: ['dorsaux', 'hautdos'],
  help: ['biceps'],
  start: { y: 8.3, z: -0.6, tilt: 8, legs: { foot: [1.5, 0], yaw: 8 }, arms: { hand: [0.9, 10.7, 5.6], elbow: [0.5, -1, -0.4], thumb: 'up' }, protract: 8 },
  ...lift({ tilt: 2, protract: -10, arms: { hand: [1.9, 10.5, 1.1], elbow: [0.3, -0.3, -1], thumb: 'up' } }, { go: 1.2, hold: 0.8, back: 2 }),
  grip: 1,
  props: [link('handL', [0, 11, 11.4]), link('handR', [0, 11, 11.4]), { ...block(0.7, 21, 0.7, 0, 11.8, 0, 'dark'), background: true }],
  view: { az: 62 },
})
