import { exercise, lift, wall } from '../engine/kit'

export default exercise({
  name: 'Wall pelvic tilt',
  label: 'Bascule du bassin au mur',
  main: ['abdominaux'],
  help: ['fessiers'],
  start: { y: 9, z: 0, tilt: 13, bend: -16, legs: { foot: [1.2, 0.9], yaw: 6 }, arms: { up: 10, plane: 80, bend: 10 } },
  ...lift({ tilt: -7, bend: 8 }, { hold: 1.2 }),
  props: wall(-1.35),
  view: { az: 74 },
})
