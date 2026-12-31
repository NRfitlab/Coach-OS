import { exercise, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Quad foam rolling',
  label: 'Rouleau sur les quadriceps',
  main: ['quadriceps'],
  help: [],
  start: { y: 2.5, z: 0, tilt: 88, neck: [-6, 0, 0], legs: { hip: 0, bend: 6, abd: 0, point: 60 }, arms: { hand: [1.6, 0.8, 7.2], elbow: [0.4, -1, -0.5], palm: 'down', fingers: 'fwd' } },
  ...sway({ z: 1.1 }, { z: -1.1 }, 1.4, 0.2),
  grip: -0.5,
  props: roller(-2.4),
  view: { az: 70 },
})
