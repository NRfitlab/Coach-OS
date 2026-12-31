import { exercise, block, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Inverted row',
  label: 'Rowing inversé',
  main: ['hautdos', 'dorsaux'],
  help: ['biceps', 'abdominaux'],
  start: { y: 2.95, z: -0.5, tilt: -76, neck: [4, 0, 0], legs: { foot: [0.9, 8.1], heel: -48, yaw: 4 }, arms: { hand: [2.6, 9.6, -3.4], elbow: [0.7, -0.4, 1], thumb: 'in' } },
  ...lift({ y: 5.6, tilt: -56, z: 0.6, neck: [6, 0, 0], arms: { hand: [2.6, 9.6, -3.4], elbow: [0.8, -1, 0.1] } }),
  grip: 1,
  props: [handle(13, [0, 9.6, -3.4]), { ...block(0.5, 14, 0.5, 6, -3.6, 0, 'dark') }, { ...block(0.5, 14, 0.5, -6, -3.6, 0, 'dark') }],
  view: { az: 64 },
})
