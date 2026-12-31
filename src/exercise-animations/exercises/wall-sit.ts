import { exercise, hold, wall } from '../engine/kit'

export default exercise({
  name: 'Wall sit',
  label: 'Chaise murale',
  main: ['quadriceps'],
  help: ['fessiers', 'mollets'],
  start: { y: 8, z: 0, tilt: -2, legs: { foot: [1.3, 4.3], yaw: 6 }, arms: { up: 6, plane: 90, bend: 8 } },
  ...hold({ y: 5.15, z: 0, tilt: -2 }, { hold: 3.4 }),
  props: wall(-1.15),
  view: { az: 58 },
})
