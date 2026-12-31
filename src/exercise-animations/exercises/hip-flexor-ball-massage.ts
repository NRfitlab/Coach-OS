import { exercise, circle, smallBall } from '../engine/kit'

export default exercise({
  name: 'Hip flexor ball massage',
  label: 'Auto-massage des fléchisseurs de hanche à la balle',
  main: ['quadriceps'],
  help: [],
  start: { y: 1.55, z: 0, tilt: 86, neck: [-4, 0, 0], legs: { hip: -4, bend: 0, abd: 3, point: 66 }, arms: { hand: [1.6, 0.4, 7.2], elbow: [1, 0.15, -0.3], palm: 'down', fingers: 'fwd' } },
  ...circle((c, s) => ({ z: 0.35 * c, x: 0.3 * s, roll: -3 * s }), 3.4),
  grip: -0.5,
  props: smallBall([1, 0.38, 0.5], 0.38),
  view: { az: 60, el: 8 },
})
