import { exercise, handle, rep } from '../engine/kit'

export default exercise({
  name: 'Ab wheel rollout',
  label: 'Roulette abdominale (ab wheel)',
  main: ['abdominaux'],
  help: ['dorsaux', 'deltoides'],
  start: { pin: ['shinL', 1.1, 0.55, 0], tilt: 66, bend: 14, legs: { hip: 72, abd: 0, rot: 0, bend: 96, point: 78 }, arms: { hand: [1.05, 0.75, 4.9], elbow: [1, 0, -0.4], thumb: 'in' } },
  ...rep({ pin: ['shinL', 1.1, 0.55, 0], tilt: 84, bend: 6, legs: { hip: 40, bend: 46 }, arms: { hand: [1.05, 0.75, 12.2] } }, { go: 2.2, hold: 0.5, back: 1.7 }),
  grip: 1,
  props: [{ shape: 'cylinder', size: [0.75, 0.55], at: 'hands', material: 'dark' }, handle(2.9)],
  view: { az: 74 },
})
