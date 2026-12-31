import { exercise, rep, wall } from '../engine/kit'

export default exercise({
  name: 'Wall angel',
  label: 'Ange au mur',
  main: ['hautdos'],
  help: ['deltoides'],
  start: { y: 9, z: 0, tilt: -2, neck: [0, 0, 0], legs: { foot: [1.3, 0.9], yaw: 8 }, arms: { up: 88, plane: 92, bend: 92, turn: 90 } },
  ...rep({ arms: { up: 152, plane: 92, bend: 40, turn: 90 } }, { go: 2, hold: 0.4, back: 2 }),
  grip: -0.6,
  props: wall(-1.35, 11),
  view: { az: 22 },
})
