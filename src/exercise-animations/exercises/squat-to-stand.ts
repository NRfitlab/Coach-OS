import { exercise, rep } from '../engine/kit'

export default exercise({
  name: 'Squat to stand',
  label: 'Squat vers debout',
  main: ['ischios', 'fessiers'],
  help: ['mollets', 'quadriceps'],
  start: { y: 8.7, z: -1, tilt: 112, bend: 34, neck: [10, 0, 0], legs: { foot: [1.9, 0], yaw: 16 }, arms: { hand: [1.7, 0.7, 1.4], elbow: [0.4, 0, 0.5], palm: 'back', fingers: 'down' } },
  ...rep({ y: 4, z: -1.3, tilt: 46, bend: -4, neck: undefined, arms: { hand: [1.7, 0.7, 1.4], elbow: [0.4, 0, 0.5] } }, { hold: 1, go: 2, back: 1.9, rest: 0.8 }),
  view: { az: 54 },
})
