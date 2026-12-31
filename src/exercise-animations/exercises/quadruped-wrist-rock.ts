import { exercise, QUAD, sway } from '../engine/kit'

export default exercise({
  name: 'Quadruped wrist rock',
  label: 'Bascule des poignets à quatre pattes',
  main: ['avantbras'],
  help: [],
  start: { ...QUAD, tilt: 82 },
  ...sway({ pin: ['shinL', 1.1, 0.55, 0], tilt: 78, legs: { hip: 66, bend: 78 } }, { pin: ['shinL', 1.1, 0.55, 0], tilt: 86, legs: { hip: 98, bend: 102 } }, 1.3, 0.4),
  grip: -1,
  view: { az: 66 },
})
