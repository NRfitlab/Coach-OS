import { exercise, circle, smallBall } from '../engine/kit'

export default exercise({
  name: 'Glute ball massage',
  label: 'Auto-massage des fessiers à la balle',
  main: ['fessiers'],
  help: [],
  start: { y: 1.65, z: 0, tilt: -30, roll: 6, neck: [8, 0, 0], legL: { foot: [1.2, 5], yaw: 4 }, legR: { ankle: [-1.3, 5.2, 4.4], knee: [1, 0.1, 0.4], point: 10 }, arms: { hand: [2.4, 0.02, -3.5], elbow: [0.4, 0, -1], palm: 'down', fingers: [0.5, 0, -1] } },
  ...circle((c, s) => ({ z: 0.45 * c, x: 0.35 * s, roll: 6 + 4 * s }), 3.2),
  grip: -1,
  props: smallBall([-1, 0.4, -0.6], 0.4),
  view: { az: 48, el: 10 },
})
