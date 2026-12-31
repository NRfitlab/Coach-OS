import { exercise, SQUAT, block, hold } from '../engine/kit'

export default exercise({
  name: 'Heel-elevated deep squat hold',
  label: 'Squat profond maintenu, talons surélevés',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets', 'adducteurs'],
  start: { ...SQUAT, legs: { foot: [2, 0], yaw: 20, heel: 14 }, arms: { hand: ['chest', 0.25, 0.1, 2.6], elbow: [1, -0.7, 0], palm: 'in', fingers: 'up' } },
  ...hold({ depth: 1.08, tilt: 26, bend: 6 }, { hold: 3.4 }),
  grip: -1,
  props: [-2, 2].map((x) => block(1.9, 0.42, 1.6, x, -0.3, 0, 'wood')),
})
