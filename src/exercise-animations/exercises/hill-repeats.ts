import { exercise, block, gait } from '../engine/kit'

export default exercise({
  name: 'Hill repeats',
  label: 'Répétitions en côte',
  main: ['quadriceps', 'fessiers', 'mollets'],
  help: ['ischios'],
  ...gait({ step: 3.8, stance: 0.4, lift: 2.9, kick: 50, y: 10.1, base: 1.4, slope: 0.16, bounce: 0.3, tilt: 16, swing: 42, elbow: 92, seconds: 0.66, heel: -9, toe: 44, width: 0.6 }),
  props: [{ ...block(6, 1, 16, 0, 0.1, 0.3, 'wall', [-9.1, 0, 0]) }],
  grip: 0.75,
  view: { az: 66 },
})
