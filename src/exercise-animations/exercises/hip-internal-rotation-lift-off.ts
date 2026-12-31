import { exercise, NINETY, lift } from '../engine/kit'

export default exercise({
  name: 'Hip internal rotation lift-off',
  label: 'Décollage de jambe en rotation interne de hanche',
  main: ['fessiers'],
  help: [],
  start: { ...NINETY, tilt: 6, armL: { hand: [2.6, 0.02, 4], elbow: [0.6, 0, -0.6], palm: 'down', fingers: 'fwd' }, armR: { hand: [2.6, 0.02, 3.6], elbow: [0.6, 0, -0.6], palm: 'down', fingers: 'fwd' } },
  ...lift({ legR: { ankle: [4.6, 1.75, -2.7], knee: [1, 0, 0.9], point: 0 } }, { hold: 1, go: 1.2 }),
  grip: -1,
  view: { az: -58, el: 12 },
})
