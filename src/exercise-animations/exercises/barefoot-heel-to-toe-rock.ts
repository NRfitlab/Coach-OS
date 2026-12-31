import { exercise, STAND, sway } from '../engine/kit'

export default exercise({
  name: 'Barefoot heel-to-toe rock',
  label: 'Bascule talon-pointe pieds nus',
  main: ['mollets'],
  help: [],
  start: { ...STAND, lock: 1, z: -0.6 },
  ...sway({ z: 0.55, tilt: 1, legs: { heel: 22 } }, { z: -1.1, tilt: 8, legs: { heel: -20 } }, 1.4, 0.35),
  view: { az: 66 },
})
