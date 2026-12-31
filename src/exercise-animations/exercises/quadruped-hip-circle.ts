import { exercise, QUAD, circle } from '../engine/kit'

export default exercise({
  name: 'Quadruped hip circle',
  label: 'Cercles de hanche à quatre pattes',
  main: ['fessiers', 'quadriceps'],
  help: [],
  start: { ...QUAD, pin: ['shinR', -1.1, 0.55, 0], legL: { hip: 90, bend: 98, abd: 4, point: 60 } },
  ...circle((c, s) => ({ legL: { hip: 58 + 32 * c, abd: 30 - 26 * c + 22 * s, bend: 98 } }), 3.4),
  grip: -1,
  view: { az: 132, el: 12 },
})
