import { exercise, block, link, pad, rep } from '../engine/kit'

export default exercise({
  name: 'Pendulum squat',
  label: 'Squat pendulaire (machine)',
  main: ['quadriceps'],
  help: ['fessiers'],
  start: { y: 8.9, z: 0, tilt: -12, neck: [8, 0, 0], legs: { foot: [1.6, 2.6], h: 1.2, yaw: 12, heel: -10 }, arms: { hand: ['chest', 2.5, 1.5, 1.7], elbow: [1, -1, 0.4], thumb: 'up' } },
  ...rep({ y: 5.2, z: -0.3, tilt: -30, neck: [18, 0, 0] }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.4, 6.4, 0.5], [0, -1.4, -1.15]), pad(['chest', 0, 0, 0], [1, 0.6, 2], [1.75, 1.75, 0.3]), pad(['chest', 0, 0, 0], [1, 0.6, 2], [-1.75, 1.75, 0.3]), block(6, 0.35, 4.4, 0, 3.4, 0.7, 'dark', [-10, 0, 0]), { ...link(['chest', 2.2, 1.6, -1.6], [2.2, 15, -15.9], 'steel', 0.16), length: 12.93, background: true }, { ...link(['chest', -2.2, 1.6, -1.6], [-2.2, 15, -15.9], 'steel', 0.16), length: 12.93, background: true }, { ...block(5.6, 15.4, 0.5, 0, -16.1, 0, 'dark'), background: true }],
  view: { az: 66 },
})
