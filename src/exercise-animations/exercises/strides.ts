import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Strides',
  label: 'Lignes droites (strides)',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  ...gait({ step: 5.2, stance: 0.31, lift: 3.9, kick: 80, y: 8.95, bounce: 0.36, tilt: 7, swing: 50, elbow: 94, seconds: 0.6, heel: 0, toe: 50, width: 0.55 }),
  grip: 0.75,
  view: { az: 58 },
})
