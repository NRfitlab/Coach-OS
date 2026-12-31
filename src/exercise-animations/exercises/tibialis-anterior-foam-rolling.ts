import { exercise, floor, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Tibialis anterior foam rolling',
  label: 'Rouleau sur le tibial antérieur',
  main: ['mollets'],
  help: [],
  start: { y: 4.7, x: 0, z: -0.6, tilt: 82, legs: { ankle: [0.9, 1.9, -4.1], knee: [0, -1, 0.8], point: 60 }, arms: floor(1.9, 4.6) },
  ...sway({ z: 0.8, tilt: 78, legs: { ankle: [0.9, 1.9, -2.7] } }, { z: -1.4, tilt: 86, legs: { ankle: [0.9, 1.9, -4.9] } }, 1.5, 0.2),
  grip: -1,
  props: roller(-1.9, 0.75, 0, 4.5),
  view: { az: 66 },
})
