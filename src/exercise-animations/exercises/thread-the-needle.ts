import { exercise, QUAD, hold } from '../engine/kit'

export default exercise({
  name: 'Thread the needle',
  label: 'Passage du fil dans l’aiguille',
  main: ['hautdos'],
  help: ['deltoides'],
  start: QUAD,
  ...hold({ tilt: 104, twist: -58, neck: [0, 0, -14], legs: { hip: 104 }, armL: { hand: [-5.4, 0.35, 4.4], elbow: [0, 0.2, 1], palm: 'up', fingers: [-1, 0, 0] }, armR: { hand: [2, 0.02, 6.6], elbow: [1, 0.3, 0], palm: 'down', fingers: 'fwd' } }, { hold: 1.4 }),
  grip: -1,
  view: { az: 28, el: 14 },
})
