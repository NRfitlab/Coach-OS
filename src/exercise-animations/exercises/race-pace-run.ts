import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Race-pace run',
  label: 'Course à allure de compétition',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  ...gait({ step: 4.6, stance: 0.34, lift: 3, kick: 68, y: 8.95, bounce: 0.33, tilt: 8, swing: 38, elbow: 90, seconds: 0.64, heel: 4, toe: 46, width: 0.6 }),
  grip: 0.75,
  view: { az: 58 },
})
