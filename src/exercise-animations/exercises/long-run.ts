import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Long run',
  label: 'Sortie longue',
  main: ['quadriceps', 'mollets'],
  help: ['fessiers', 'ischios'],
  ...gait({ step: 3.3, stance: 0.42, lift: 1.4, kick: 40, y: 8.95, bounce: 0.24, tilt: 4, swing: 22, elbow: 86, seconds: 0.76, heel: 8, toe: 38, width: 0.6 }),
  grip: 0.75,
  view: { az: 58 },
})
