import { block, exercise, rep } from '../engine/kit'

export default exercise({
  name: 'Incline push-up',
  label: 'Pompe mains surélevées',
  main: ['pectoraux', 'triceps'],
  help: ['deltoides', 'abdominaux'],
  start: { y: 6.3, z: 0.7, tilt: 56, neck: [-6, 0, 0], legs: { foot: [0.9, -7.9], yaw: 0, heel: 52 }, arms: { hand: [2.5, 4.33, 7.5], elbow: [0.75, 0, -1], palm: 'down', fingers: 'fwd' } },
  ...rep({ y: 4.75, z: 1.35, tilt: 68, neck: [-4, 0, 0] }, { go: 1.8, hold: 0.4, back: 1.3 }),
  grip: -1,
  props: [block(9, 0.8, 2.8, 0, 8, 3.5), block(0.5, 3.5, 0.5, 3.6, 8, 0, 'steel'), block(0.5, 3.5, 0.5, -3.6, 8, 0, 'steel')],
  view: { az: 66, el: 9 },
})
