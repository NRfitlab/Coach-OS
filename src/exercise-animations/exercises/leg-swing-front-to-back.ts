import { circle, exercise, sideWall, STAND } from '../engine/kit'

export default exercise({
  name: 'Leg swing front-to-back',
  label: 'Balancé de jambe avant-arrière',
  main: ['ischios', 'quadriceps'],
  help: ['fessiers'],
  start: { ...STAND, x: 0.5, tilt: -4, bend: 0, legL: { foot: [0.7, 0], yaw: 3 }, legR: { hip: 64, bend: 6, abd: 0, point: 0 }, armL: { hand: [4.6, 13.8, 1.6], elbow: [0.8, -0.9, -0.1], palm: 'out', fingers: 'up' }, armR: { up: -2, plane: 6, bend: 20 } },
  ...circle((c, s) => ({ tilt: 5 - 9 * c, bend: -3 + 3 * c, legR: { hip: 19 + 45 * c, bend: 16 - 10 * c + 6 * s }, armR: { up: 16 - 18 * c, plane: 6, bend: 20 } }), 1.6),
  grip: -1,
  props: sideWall(4.8, 7),
  view: { az: -48 },
})
