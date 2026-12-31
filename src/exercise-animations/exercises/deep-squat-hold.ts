import { exercise, SQUAT, hold } from '../engine/kit'

export default exercise({
  name: 'Deep squat hold',
  label: 'Squat profond maintenu',
  main: ['adducteurs', 'fessiers'],
  help: ['mollets'],
  start: { ...SQUAT, legs: { foot: [2.1, 0], yaw: 22 }, arms: { hand: ['chest', 0.25, 0.1, 2.6], elbow: [1, -0.7, 0], palm: 'in', fingers: 'up' } },
  ...hold({ depth: 1.08, tilt: 30, bend: 6 }, { hold: 3.4 }),
  grip: -1,
})
