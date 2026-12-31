import { exercise, STAND, hold } from '../engine/kit'

export default exercise({
  name: 'Cross-body shoulder stretch',
  label: 'Étirement de l’épaule bras croisé',
  main: ['deltoides'],
  help: ['hautdos'],
  start: { ...STAND, armR: { up: 80, plane: -6, bend: 4 }, armL: { hand: ['foreR', 0.1, 0.1, 0.6], elbow: [0.8, -1, 0.2], palm: 'back', fingers: [-1, 0.2, 0] } },
  ...hold({ armR: { up: 84, plane: -52, bend: 8 }, protract: 8 }),
  view: { az: -16, on: ['chest', 0, -0.4, 0], half: 5.4 },
})
