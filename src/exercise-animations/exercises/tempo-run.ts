import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Tempo run',
  label: 'Course tempo',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  ...gait({ step: 4.3, stance: 0.36, lift: 2.7, kick: 62, y: 8.95, bounce: 0.32, tilt: 7, swing: 34, elbow: 90, seconds: 0.67, heel: 6, toe: 44, width: 0.6 }),
  grip: 0.75,
  view: { az: 58 },
})
