import { exercise, QUAD, hold } from '../engine/kit'

export default exercise({
  name: 'Quadruped rock back',
  label: 'Bascule arrière à quatre pattes',
  main: ['fessiers', 'quadriceps'],
  help: ['adducteurs'],
  start: QUAD,
  ...hold({ pin: ['shinL', 1.1, 0.55, 0], tilt: 90, neck: [-8, 0, 0], legs: { hip: 138, bend: 138 } }, { hold: 1.4 }),
  grip: -1,
  view: { az: 70 },
})
