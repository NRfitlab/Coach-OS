import { exercise, dumbbells, gait } from '../engine/kit'

export default exercise({
  name: 'Overhead carry',
  label: 'Marche bras en l’air',
  main: ['deltoides', 'abdominaux'],
  help: ['hautdos', 'triceps'],
  ...gait({ step: 3.8, seconds: 1.5, tilt: 0, pose: { armL: { reach: [2.3, 0.4], thumb: 'back' } }, swing: 14 }),
  grip: 1,
  props: dumbbells(['handL'], 0.72),
  view: { az: 46 },
})
