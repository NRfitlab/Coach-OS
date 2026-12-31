import { exercise, block, dumbbells, lift, pad } from '../engine/kit'

export default exercise({
  name: 'Chest-supported row',
  label: 'Rowing poitrine appuyée',
  main: ['hautdos', 'dorsaux'],
  help: ['biceps', 'deltoides'],
  start: { y: 6.7, z: 0, tilt: 48, neck: [-14, 0, 0], legs: { foot: [1.6, -3.4], yaw: 6, heel: 30 }, arms: { hang: [0.3], thumb: 'fwd' } },
  ...lift({ arms: { hand: ['thorax', 2.4, 0, 0.8], elbow: [0.6, 1, -0.6], thumb: 'fwd' } }),
  grip: 1,
  props: [...dumbbells(), pad(['chest', 0, 0, 0], [2.6, 4, 0.7], [0, -0.3, 2.25]), block(0.5, 7, 0.5, 0, 4.4, 0, 'steel'), block(0.5, 3.6, 0.5, 0, 0.8, 0, 'steel'), block(0.5, 0.4, 6, 0, 2.4, 0, 'steel')],
  view: { az: 62 },
})
