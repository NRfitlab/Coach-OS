import { exercise, NECK_VIEW, lift, wall } from '../engine/kit'

export default exercise({
  name: 'Wall chin tuck',
  label: 'Rétraction du menton contre un mur',
  main: ['hautdos'],
  help: [],
  start: { y: 9, z: 0, tilt: -2, neck: [0, 0, 0], chin: 0.5, legs: { foot: [1.2, 0.9], yaw: 6 }, arms: { up: 10, plane: 80, bend: 10 } },
  ...lift({ chin: -0.75 }, { hold: 1.8 }),
  props: wall(-1.35),
  view: { az: 80, ...NECK_VIEW },
})
