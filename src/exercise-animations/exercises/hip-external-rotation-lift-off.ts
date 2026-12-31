import { exercise, NINETY, lift } from '../engine/kit'

export default exercise({
  name: 'Hip external rotation lift-off',
  label: 'Décollage de jambe en rotation externe de hanche',
  main: ['fessiers'],
  help: [],
  start: { ...NINETY, tilt: 6, armL: { hand: [2.6, 0.02, 4], elbow: [0.6, 0, -0.6], palm: 'down', fingers: 'fwd' }, armR: { hand: [2.6, 0.02, 3.6], elbow: [0.6, 0, -0.6], palm: 'down', fingers: 'fwd' } },
  ...lift({ legL: { ankle: [-1.3, 1.7, 4.2], knee: [1, 0, 0.6], point: 0 } }, { hold: 1, go: 1.2 }),
  grip: -1,
  view: { az: 18, el: 12 },
})
