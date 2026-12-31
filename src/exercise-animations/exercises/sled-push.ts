import { exercise, block, gait } from '../engine/kit'

export default exercise({
  name: 'Sled push',
  label: 'Poussée de traîneau',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets', 'abdominaux'],
  ...gait({ step: 4.4, stance: 0.58, seconds: 1.15, y: 7.2, tilt: 52, bounce: 0.1, width: 1, toe: 52, heel: -30, lift: 1.2, kick: 20, pose: { z: 3, turn: 0, twist: 0, arms: { hand: [2.2, 8.4, 9.6], elbow: [0.6, -0.6, -0.6], thumb: 'up' } } }),
  grip: 1,
  props: [...[2.2, -2.2].map((x) => block(0.35, 10.2, 0.35, x, 9.6, 0.5, 'steel')), ...[2.2, -2.2].map((x) => block(0.6, 0.6, 9, x, 12.5, 0, 'dark')), block(4.4, 0.4, 1.6, 0, 12.5, 0.6, 'dark'), { shape: 'cylinder', size: [2, 0.5], at: [0, 1.3, 12.5], rotate: [0, 0, 90], material: 'dark' }, { shape: 'cylinder', size: [2, 0.5], at: [0, 1.85, 12.5], rotate: [0, 0, 90], material: 'dark' }, block(0.4, 4, 0.4, 0, 12.5, 0.8, 'steel')],
  view: { az: 66 },
})
