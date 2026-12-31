import { dumbbells, exercise, PLANK, sides } from '../engine/kit'

export default exercise({
  name: 'Renegade row',
  label: 'Rowing en planche (renegade row)',
  main: ['dorsaux', 'abdominaux'],
  help: ['biceps', 'obliques'],
  start: { ...PLANK, y: 4.55, tilt: 71, legs: { foot: [2.1, -9.1], yaw: 0, heel: 68 }, arms: { hand: [2, 0.66, 5.1], elbow: [0.35, 0, -1], thumb: 'fwd' } },
  ...sides({ x: -0.5, armL: { hand: [2.3, 2.95, 3.65], elbow: [0.2, 0.7, -1], thumb: 'fwd' } }, { go: 1, hold: 0.5, back: 1.2, rest: 0.4 }),
  grip: 1,
  props: dumbbells(),
  view: { az: 56, el: 10 },
})
