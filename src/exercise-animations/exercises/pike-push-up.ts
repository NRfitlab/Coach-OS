import { exercise, rep } from '../engine/kit'

export default exercise({
  name: 'Pike push-up',
  label: 'Pompe piquée (pike push-up)',
  main: ['deltoides', 'triceps'],
  help: ['pectoraux', 'abdominaux'],
  start: { y: 9, z: -2.4, tilt: 148, neck: [-4, 0, 0], legs: { foot: [1, -7.6], yaw: 0, heel: 46 }, arms: { hand: [2.3, 0.02, 3.2], elbow: [0.7, 0, -1], palm: 'down', fingers: 'fwd' } },
  ...rep({ y: 8.1, z: -1.3, tilt: 153, neck: [-10, 0, 0] }, { go: 2, hold: 0.4, back: 1.5 }),
  grip: -1,
  view: { az: 74 },
})
