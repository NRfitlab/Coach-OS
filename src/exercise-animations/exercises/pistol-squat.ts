import { exercise, rep } from '../engine/kit'

export default exercise({
  name: 'Pistol squat',
  label: 'Squat pistolet',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets', 'abdominaux'],
  start: { legL: { foot: [0.7, 0], yaw: 6 }, legR: { hip: 26, bend: 6, point: 0, abd: 0 }, arms: { up: 70, plane: 2, turn: -45, bend: 6 } },
  ...rep({ depth: 1, tilt: 34, bend: 18, legR: { hip: 128, bend: 4 }, arms: { up: 116 } }),
})
