import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Alternate-leg bounding',
  label: 'Foulées bondissantes',
  main: ['fessiers', 'quadriceps', 'mollets'],
  help: ['ischios'],
  ...gait({ step: 5.4, stance: 0.22, lift: 3.4, kick: 34, y: 9.55, bounce: 0.95, tilt: 5, swing: 66, elbow: 84, seconds: 1.12, heel: 4, toe: 52, width: 0.55 }),
  grip: 0.6,
  view: { az: 64 },
})
