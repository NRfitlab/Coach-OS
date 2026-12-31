import { exercise, hold } from '../engine/kit'

export default exercise({
  name: 'Pigeon stretch',
  label: 'Posture du pigeon',
  main: ['fessiers', 'quadriceps'],
  help: [],
  start: { y: 1.9, z: 0, x: 0.3, tilt: 38, bend: -22, neck: [0, 0, 0], legL: { ankle: [-1.4, 0.75, 3.2], knee: [1, -0.1, 0.8], point: 40, spin: 40 }, legR: { ankle: [1, 0.6, -8.4], knee: [0, -1, 0], point: 78 }, arms: { hand: [2.3, 0.02, 4.4], elbow: [0.5, 0, -1], palm: 'down', fingers: 'fwd' } },
  ...hold({ y: 1.7, tilt: 64, bend: 10, arms: { hand: [2, 0.35, 7.6], elbow: [0.5, -0.6, -0.6], palm: 'down', fingers: 'fwd' } }),
  grip: -0.7,
  view: { az: 44, el: 12 },
})
