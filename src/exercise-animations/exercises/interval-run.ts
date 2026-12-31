import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Interval run',
  label: 'Course en fractionné',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  ...gait({ step: 4.8, stance: 0.33, lift: 3.4, kick: 74, y: 8.95, bounce: 0.35, tilt: 9, swing: 44, elbow: 92, seconds: 0.62, heel: 4, toe: 48, width: 0.6 }),
  grip: 0.75,
  view: { az: 58 },
})
