import { exercise, bench, block, lift } from '../engine/kit'

export default exercise({
  name: 'Seated calf raise',
  label: 'Montée sur pointes assis',
  main: ['mollets'],
  help: [],
  start: { y: 5.6, z: -0.4, tilt: -2, legs: { foot: [1.3, 3.5], h: 1, yaw: 4, heel: -14, onBall: true }, arms: { hand: ['thighL', 0.2, -3.2, 2.25], elbow: [1, -0.6, -0.3], thumb: 'in' } },
  ...lift({ legs: { heel: 40 } }, { hold: 1 }),
  grip: 1,
  props: [...bench(4.7, -2.4, 1.6, 3), block(5, 0.9, 1.6, 0, 5.3, 0, 'dark'), { shape: 'box', size: [4.4, 0.6, 1.3], at: ['thighL', -1.4, -3.5, 1.75], material: 'pad' }],
  view: { az: 58 },
})
