import { exercise, GOBLET, SQUAT, rep, upright } from '../engine/kit'

export default exercise({
  name: 'Goblet squat',
  label: 'Squat gobelet',
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux'],
  start: { ...SQUAT, legs: { foot: [2, 0], yaw: 22 }, ...GOBLET },
  ...rep({ depth: 1, tilt: 22 }),
  grip: -1, load: 0.25,
  props: upright([0, -1, 0]),
})
