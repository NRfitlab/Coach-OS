import { exercise, CHILD, sides } from '../engine/kit'

export default exercise({
  name: 'Child’s pose side reach',
  label: 'Posture de l’enfant, bras vers le côté',
  main: ['dorsaux'],
  help: ['obliques'],
  start: CHILD,
  ...sides({ side: 22, turn: -8, armL: { hand: [-1.6, 0.02, 5.8], elbow: [1, 0.3, 0], palm: 'down', fingers: [0.4, 0, 1] }, armR: { hand: [4.4, 0.02, 4.6], elbow: [1, 0.3, 0], palm: 'down', fingers: [0.4, 0, 1] } }, { hold: 1.6 }),
  grip: -1,
  view: { az: 40, el: 24 },
})
