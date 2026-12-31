import { exercise, STAND, block, hold } from '../engine/kit'

export default exercise({
  name: 'Standing quad stretch',
  label: 'Étirement des quadriceps debout',
  main: ['quadriceps'],
  help: [],
  start: { ...STAND, legR: { foot: [0.7, 0], yaw: 3 }, legL: { hip: -9, bend: 148, abd: 0, point: 58 }, armL: { hand: ['footL', 0, 0.45, 1.2], elbow: [0.6, 0, -1], thumb: 'in' }, armR: { hand: [2.8, 12, 2.6], elbow: [0.5, -1, -0.4], palm: 'out', fingers: 'fwd' } },
  ...hold({ legL: { hip: -15, bend: 150, abd: 0, point: 58 }, tilt: -2 }),
  grip: 0.6,
  props: [block(0.4, 13.6, 0.4, -2.8, 2.6, 0, 'dark')],
  view: { az: 66 },
})
