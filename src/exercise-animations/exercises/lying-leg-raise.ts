import { exercise, lift, SUPINE } from '../engine/kit'

export default exercise({
  name: 'Lying leg raise',
  label: 'Relevé de jambes allongé',
  main: ['abdominaux'],
  help: ['quadriceps'],
  start: { ...SUPINE, z: 0, legs: { hip: 6, bend: 3, abd: 0, point: 35 }, arms: { hand: [2.7, 0.05, -0.3], elbow: [1, 0.2, 0], palm: 'down', fingers: [0.1, 0, 1] } },
  ...lift({ tilt: -94, legs: { hip: 92 } }, { go: 1.5, hold: 0.3, back: 2.7 }),
  view: { az: 80 },
})
