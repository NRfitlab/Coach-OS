import { exercise, block, handle, lift, link, pad } from '../engine/kit'

export default exercise({
  name: 'Machine row',
  label: 'Rowing à la machine',
  main: ['dorsaux', 'hautdos'],
  help: ['biceps'],
  start: { y: 5.6, z: 0, tilt: 4, legs: { foot: [1.8, 3.4], yaw: 10 }, arms: { hand: ['chest', 1.9, -0.6, 5.3], elbow: [0.5, -0.8, -0.6], thumb: 'up' } },
  ...lift({ arms: { hand: ['chest', 2.1, -1.2, 1.7] } }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [2.6, 2.8, 0.7], [0, -0.2, 2.25]), block(0.5, 7.4, 0.5, 0, 2.6, 0, 'dark'), block(3.2, 0.7, 3.4, 0, 0.2, 3.9), block(0.7, 3.9, 0.7, 0, 0.2, 0, 'dark'), handle(1.1, 'handL'), handle(1.1, 'handR'), ...[2, -2].map((x) => ({ ...link(x > 0 ? 'handL' : 'handR', [x * 1.65, 0.8, 4], 'steel', 0.17), length: 7.5 })), ...[3.3, -3.3].map((x) => block(0.4, 0.4, 4.2, x, 5.6, 0.6, 'dark')), { ...block(7, 3.6, 0.6, 0, 7.6, 0, 'dark'), background: true }],
  view: { az: 56 },
})
