import { exercise, QUAD, lift } from '../engine/kit'

export default exercise({
  name: 'Quadruped fire hydrant',
  label: 'Chien qui lève la patte (à quatre pattes)',
  main: ['fessiers'],
  help: [],
  start: { ...QUAD, pin: ['shinR', -1.1, 0.55, 0] },
  ...lift({ legL: { hip: 88, bend: 92, abd: 58, rot: 0, point: 60 } }, { hold: 0.6 }),
  grip: -1,
  view: { az: 146, el: 10 },
})
