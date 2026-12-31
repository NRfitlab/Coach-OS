import { exercise, QUAD, lift } from '../engine/kit'

export default exercise({
  name: 'Quadruped hip extension',
  label: 'Extension de hanche à quatre pattes',
  main: ['fessiers'],
  help: ['ischios', 'erecteurs'],
  start: { ...QUAD, pin: ['shinR', -1.1, 0.55, 0] },
  ...lift({ legL: { hip: -2, bend: 4, abd: 0, point: 20 } }, { hold: 0.8 }),
  grip: -1,
  view: { az: 74 },
})
