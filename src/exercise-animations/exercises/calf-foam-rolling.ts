import { exercise, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Calf foam rolling',
  label: 'Rouleau sur les mollets',
  main: ['mollets'],
  help: [],
  start: { y: 1.9, z: 0, tilt: -44, neck: [6, 0, 0], legs: { hip: 52, bend: 4, abd: 0, point: 10 }, arms: { hand: [2.2, 0.02, -3], elbow: [0.4, 0, -1], palm: 'down', fingers: [0.5, 0, -1] } },
  ...sway({ z: 1.1 }, { z: -1.1 }, 1.4, 0.2),
  grip: -1,
  props: roller(6.1),
  view: { az: 66 },
})
