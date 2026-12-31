import { exercise, SQUAT, block, rep } from '../engine/kit'

export default exercise({
  name: 'Heel-elevated squat',
  label: 'Squat talons surélevés',
  main: ['quadriceps'],
  help: ['fessiers', 'mollets'],
  start: { ...SQUAT, legs: { foot: [1.5, 0], yaw: 14, heel: 14 }, arms: { up: 64, plane: 2, turn: -45, bend: 7 } },
  ...rep({ depth: 1, tilt: 24, arms: { up: 112 } }),
  props: [...[-1.5, 1.5].map((x) => block(1.9, 0.42, 1.6, x, -0.3, 0, 'dark'))],
})
