import { exercise, gait } from '../engine/kit'

export default exercise({
  name: 'Sandbag carry',
  label: 'Marche avec sac de sable',
  main: ['abdominaux', 'hautdos'],
  help: ['biceps', 'fessiers'],
  ...gait({ step: 3.8, seconds: 1.5, tilt: 0, arms: { hand: ['chest', 1.1, -0.9, 3.15], elbow: [1, -1, 0], thumb: 'up' } }),
  props: [{ shape: 'cylinder', size: [1, 5.2], at: ['chest', 0, 0, 0], offset: [0, 0.15, 2.85], material: 'wood' }],
  view: { az: 50 },
})
