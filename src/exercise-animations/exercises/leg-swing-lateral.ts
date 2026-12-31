import { exercise, STAND, loop, wall } from '../engine/kit'

export default exercise({
  name: 'Leg swing lateral',
  label: 'Balancé de jambe latéral',
  main: ['adducteurs', 'fessiers'],
  help: [],
  start: { ...STAND, x: 0.6, z: 0, tilt: 5, legL: { foot: [0.7, 0], yaw: 0 }, legR: { hip: 12, bend: 4, abd: 0, point: 10 }, arms: { hand: [1.9, 13.4, 4.9], elbow: [0.6, -1, -0.3], palm: 'fwd', fingers: 'up' } },
  ...loop([{ roll: 4, legR: { hip: 10, abd: 44 } }, { roll: -4, legR: { hip: 22, abd: -30 } }], 0.76),
  grip: -1,
  props: wall(5.1, 8),
  view: { az: 158 },
})
