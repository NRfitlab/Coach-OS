import { exercise, SQUAT, barbell, rep } from '../engine/kit'

export default exercise({
  name: 'Zombie squat',
  label: 'Squat zombie',
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux', 'hautdos'],
  start: { ...SQUAT, arms: { up: 97, plane: 2, turn: -45, bend: 4 } },
  ...rep({ depth: 1, tilt: 18, neck: [-18, 0, 0], arms: { up: 108, plane: 2, turn: -45, bend: 4 } }),
  load: 0.5,
  props: barbell('upperArms'),
  view: { az: 50 },
})
