import { exercise, QUAD, hold } from '../engine/kit'

export default exercise({
  name: 'Puppy pose',
  label: 'Posture du chiot',
  main: ['dorsaux', 'hautdos'],
  help: ['pectoraux'],
  start: QUAD,
  ...hold({ tilt: 122, bend: -30, neck: [-10, 0, 0], legs: { hip: 122 }, arms: { hand: [1.9, 0.02, 9.4], elbow: [1, 0.3, 0], palm: 'down', fingers: 'fwd' } }),
  grip: -1,
  view: { az: 72 },
})
