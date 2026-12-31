import { exercise, rep, wall } from '../engine/kit'

export default exercise({
  name: 'Handstand push-up',
  label: 'Pompe en équilibre sur les mains (handstand push-up)',
  main: ['deltoides', 'triceps'],
  help: ['abdominaux'],
  start: { y: 10.62, z: -0.3, tilt: 184, neck: [-22, 0, 0], legs: { hip: 0, bend: 2, point: 40, abd: 1 }, arms: { hand: [2.5, 0.02, -1.2], elbow: [0.6, 0, -1], palm: 'down', fingers: 'fwd' } },
  ...rep({ y: 7.8, z: -0.3, tilt: 184, neck: [-26, 0, 0] }, { go: 2, hold: 0.4, back: 1.6 }),
  grip: -1,
  props: wall(1.15),
  view: { az: 118 },
})
