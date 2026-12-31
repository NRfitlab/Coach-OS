import { exercise, ON_HIPS, block, lift, step } from '../engine/kit'

export default exercise({
  name: 'Standing pelvic hike',
  label: 'Bascule latérale du bassin debout',
  main: ['obliques', 'fessiers'],
  help: ['erecteurs'],
  start: { y: 10.75, z: -0.1, x: 0.7, tilt: 1, roll: 11, side: -11, legL: { foot: [0.9, 0], h: 1.6, yaw: 4 }, legR: { hip: 2, bend: 2, abd: 8, point: 0 }, armL: ON_HIPS, armR: { hand: [3, 12.6, 1.6], elbow: [0.5, -1, -0.4], thumb: 'up' } },
  ...lift({ y: 10.75, x: 1.1, roll: -9, side: 9, legR: { hip: 2, bend: 2, abd: -4, point: 0 } }, { hold: 0.7 }),
  props: [...step(1.6, 0.3, { w: 2.4, d: 4, x: 1.6 }), block(0.4, 14, 0.4, -3, 1.6, 0, 'dark')],
  grip: 0.5,
  view: { az: 6 },
})
