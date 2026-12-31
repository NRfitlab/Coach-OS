import { crossed, exercise, CROSSED, block, rep } from '../engine/kit'

export default exercise({
  name: 'Sissy squat',
  label: 'Sissy squat',
  main: ['quadriceps'],
  help: ['abdominaux'],
  start: { legs: { foot: [1.2, 0], yaw: 4 }, armL: { hand: [2.7, 10.4, 2.6], elbow: [0.5, -1, -0.6], thumb: 'up' }, armR: CROSSED, z: -0.4 },
  ...rep({ y: 6.6, z: 2, tilt: -36, neck: [12, 0, 0], armR: crossed(-36), legs: { foot: [1.2, 0], heel: 46 } }),
  grip: 0.6,
  props: [block(0.4, 13, 0.4, 2.7, 2.6, 0, 'dark')],
  view: { az: 72 },
})
