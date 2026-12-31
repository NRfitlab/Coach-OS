import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Easy run',
  label: 'Course facile',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  ...gait({ step: 3.6, stance: 0.4, lift: 1.7, kick: 46, y: 8.95, bounce: 0.28, tilt: 5, swing: 26, elbow: 88, seconds: 0.74, heel: 8, toe: 40, width: 0.6 }),
  grip: 0.75,
  view: { az: 58 },
})
