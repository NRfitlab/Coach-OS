import { exercise, STAND, block, hold } from '../engine/kit'

export default exercise({
  name: 'Standing figure-four stretch',
  label: 'Figure 4 debout',
  main: ['fessiers'],
  help: [],
  start: { ...STAND, y: 8.8, x: -0.6, tilt: 10, legR: { foot: [0.6, 0], yaw: 4 }, legL: { ankle: ['thighR', 0.5, -3.5, 1.15], knee: [1, 0.1, 0.4], point: 0 }, arms: { hand: [2, 9.1, 5.2], elbow: [0.7, -1, -0.4], thumb: 'in' } },
  ...hold({ y: 6.3, z: -2.4, tilt: 40, neck: [-8, 0, 0] }),
  grip: 0.8,
  props: [block(6, 0.3, 0.3, 0, 5.35, 8.95, 'steel'), ...[-2.9, 2.9].map((x) => block(0.3, 9, 0.3, x, 5.35, 0, 'steel'))],
  view: { az: 48 },
})
