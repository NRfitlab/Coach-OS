import { exercise, block, cable, footPlate, handle, lift, link } from '../engine/kit'

const FEET = { foot: [1.2, 7.9], h: 1.6, heel: -50, yaw: 4 } as const

export default exercise({
  name: 'Seated cable row',
  label: 'Rowing assis à la poulie',
  main: ['dorsaux', 'hautdos'],
  help: ['biceps'],
  start: { y: 4.2, z: 0, tilt: 8, legs: FEET, arms: { hand: [0.55, 7.15, 6.8], elbow: [0.4, -0.7, -0.8], thumb: 'up' } },
  ...lift({ tilt: -4, arms: { hand: [0.7, 6.75, 1.9] } }),
  grip: 1,
  props: [...cable([0, 7, 12]), link('handL', 'handR', 'steel', 0.12), handle(1, 'handL'), handle(1, 'handR'), block(3, 0.6, 6, 0, 0.4, 2.6), block(0.5, 2.6, 0.5, 0, -1.8, 0, 'steel'), block(0.5, 2.6, 0.5, 0, 2.6, 0, 'steel'), footPlate(FEET)],
  view: { az: 64 },
})
