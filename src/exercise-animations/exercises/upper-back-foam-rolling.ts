import { exercise, crossed, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Upper back foam rolling',
  label: 'Rouleau sur le haut du dos',
  main: ['hautdos'],
  help: [],
  start: { y: 2.6, z: 0, tilt: -92, neck: [22, 0, 0], legs: { foot: [1.4, 3.8], yaw: 4 }, arms: crossed(-92) },
  ...sway({ z: 0.9 }, { z: -0.9 }, 1.4, 0.2),
  props: roller(-3.6),
  view: { az: 74 },
})
