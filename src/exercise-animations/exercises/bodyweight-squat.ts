import { exercise, rep } from '../engine/kit'

export default exercise({
  name: 'Bodyweight squat',
  label: 'Squat au poids du corps',
  main: ['quadriceps', 'fessiers'],
  help: ['adducteurs', 'ischios', 'erecteurs', 'abdominaux', 'mollets'],
  start: { depth: 0, tilt: 2, legs: { foot: [1.95, 0], yaw: 20 }, arms: { up: 64, plane: 2, turn: -45, bend: 7 } },
  ...rep({ depth: 1, tilt: 37, arms: { up: 126, plane: 2 } }),
})
