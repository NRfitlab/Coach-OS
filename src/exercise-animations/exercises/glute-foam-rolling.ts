import { exercise, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Glute foam rolling',
  label: 'Rouleau sur les fessiers',
  main: ['fessiers'],
  help: [],
  start: { y: 2.3, z: 0, tilt: -50, roll: 8, neck: [8, 0, 0], legL: { foot: [1.2, 5], yaw: 4 }, legR: { ankle: ['thighL', -0.5, -3.6, 1.15], knee: [1, 0.1, 0.4], point: 10 }, arms: { hand: [2.4, 0.02, -4.2], elbow: [0.4, 0, -1], palm: 'down', fingers: [0.5, 0, -1] } },
  ...sway({ z: 0.65 }, { z: -0.65 }, 1.3, 0.2),
  grip: -1,
  props: roller(-0.5),
  view: { az: 46, el: 10 },
})
