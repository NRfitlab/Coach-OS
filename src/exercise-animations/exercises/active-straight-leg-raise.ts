import { exercise, SUPINE, lift } from '../engine/kit'

export default exercise({
  name: 'Active straight-leg raise',
  label: 'Élévation active de la jambe tendue',
  main: ['ischios', 'quadriceps'],
  help: ['abdominaux'],
  start: { ...SUPINE, z: 0, legs: { hip: 0, bend: 2, abd: 2, point: 0 } },
  ...lift({ legL: { hip: 80, bend: 3, abd: 2, point: -8 } }, { hold: 0.7 }),
  view: { az: 74 },
})
