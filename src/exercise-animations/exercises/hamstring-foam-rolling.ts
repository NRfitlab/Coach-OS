import { exercise, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Hamstring foam rolling',
  label: 'Rouleau sur les ischio-jambiers',
  main: ['ischios'],
  help: [],
  start: { y: 2.1, z: 0, tilt: -42, neck: [8, 0, 0], legs: { hip: 58, bend: 4, abd: 0, point: 10 }, arms: { hand: [2.3, 0.02, -3], elbow: [0.4, 0, -1], palm: 'down', fingers: [0.5, 0, -1] } },
  ...sway({ z: 1.2 }, { z: -1.1 }, 1.4, 0.2),
  grip: -1,
  props: roller(2.9),
  view: { az: 66 },
})
