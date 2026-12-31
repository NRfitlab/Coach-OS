import { exercise, ON_HIPS, STAND, circle, sideWall } from '../engine/kit'

export default exercise({
  name: 'Standing hip circle',
  label: 'Cercles de hanche debout',
  main: ['fessiers'],
  help: ['quadriceps'],
  start: { ...STAND, x: 0.5, legL: { foot: [0.7, 0], yaw: 3 }, legR: { hip: 74, bend: 92, abd: 4, point: 14 }, armL: { hand: [4.2, 13, 1.2], elbow: [0.6, -1, 0], palm: 'out', fingers: 'up' }, armR: ON_HIPS },
  ...circle((c, s) => ({ legR: { hip: 48 + 34 * c, abd: 24 - 20 * c + 24 * s, bend: 92 }, roll: -4 * s }), 3),
  grip: -1,
  props: sideWall(4.4, 7),
  view: { az: -24 },
})
