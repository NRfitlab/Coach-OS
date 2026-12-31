import { footPlate, exercise, block, link, pad, rep } from '../engine/kit'

export default exercise({
  name: 'Hack squat',
  label: 'Hack squat (machine)',
  main: ['quadriceps'],
  help: ['fessiers'],
  start: { y: 8.8, z: -0.7, tilt: -28, neck: [14, 0, 0], legs: { foot: [1.6, 3.3], h: 1.4, yaw: 12, heel: -18 }, arms: { hand: ['chest', 2.5, 1.5, 1.7], elbow: [1, -1, 0.4], thumb: 'up' } },
  ...rep({ y: 5.7, z: 0.95, tilt: -28 }),
  grip: 1,
  props: [pad(['chest', 0, 0, 0], [3.4, 6.4, 0.5], [0, -1.4, -1.15]), pad(['chest', 0, 0, 0], [1, 0.6, 2], [1.75, 1.75, 0.3]), pad(['chest', 0, 0, 0], [1, 0.6, 2], [-1.75, 1.75, 0.3]), footPlate({ foot: [1.6, 3.3], h: 1.4, heel: -18 }, 6, 4.4), { ...link([2.4, 0.4, 3.4], [2.4, 14.5, -4.6], 'steel', 0.14), background: true }, { ...link([-2.4, 0.4, 3.4], [-2.4, 14.5, -4.6], 'steel', 0.14), background: true }],
  view: { az: 68 },
})
