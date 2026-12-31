import { exercise, lift, wall } from '../engine/kit'

export default exercise({
  name: 'Tibialis raise',
  label: 'Relevé du tibial antérieur',
  main: ['mollets'],
  help: [],
  start: { y: 8.75, z: -1.5, tilt: -3, legs: { foot: [1.1, 2.2], yaw: 4 }, arms: { up: 8, plane: 84, bend: 8 } },
  ...lift({ legs: { heel: -26 } }, { hold: 1 }),
  props: wall(-2.75),
  view: { az: 62 },
})
