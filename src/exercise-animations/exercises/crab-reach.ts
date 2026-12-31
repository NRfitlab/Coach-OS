import { exercise, sides } from '../engine/kit'

export default exercise({
  name: 'Crab reach',
  label: 'Crabe avec bras levé',
  main: ['fessiers', 'hautdos'],
  help: ['deltoides'],
  start: { y: 4.3, z: 0, tilt: -84, neck: [14, 0, 0], legs: { foot: [1.4, 4.2], yaw: 4 }, arms: { hand: [2.2, 0.02, -4.6], elbow: [0.3, 0, -1], palm: 'down', fingers: [0.3, 0, 1] } },
  ...sides({ y: 4.7, tilt: -92, twist: -34, roll: 0, armL: { hand: [-0.6, 7.6, -8.6], elbow: [0.6, 0.4, 0.4] } }, { go: 1.4, hold: 0.8, back: 1.3 }),
  grip: -0.7,
  view: { az: 60, el: 8 },
})
