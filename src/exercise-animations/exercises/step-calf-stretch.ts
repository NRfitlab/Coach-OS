import { exercise, RELAX, block, hold, step } from '../engine/kit'

export default exercise({
  name: 'Step calf stretch',
  label: 'Étirement du mollet sur marche (talon en bas)',
  main: ['mollets'],
  help: [],
  start: { lock: 1, z: -0.35, tilt: 1, legs: { foot: [1.1, 0], h: 1.7, yaw: 4, heel: 2, onBall: true }, armR: RELAX, armL: { hand: [2.8, 12.8, 2.6], elbow: [0.5, -1, -0.4], thumb: 'up' } },
  ...hold({ z: -0.65, legs: { heel: -24 } }),
  grip: 0.5,
  props: [...step(1.68, 1.4, { d: 2.8 }), block(0.4, 14, 0.4, 2.8, 2.6, 0, 'dark')],
  view: { az: 66 },
})
